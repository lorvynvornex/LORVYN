from django.contrib.auth import get_user_model
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError as DjangoValidationError
from django.db import transaction
from rest_framework import serializers
from .models import Workspace, Membership, Client, Lead, Project, Task, Milestone, Deliverable, Invoice, TimeEntry, Message, ActivityLog, ContactInquiry

User = get_user_model()

def current_workspace(serializer):
    request = serializer.context.get("request")
    if not request or not request.user.is_authenticated:
        return None
    membership = request.user.memberships.select_related("workspace").order_by("joined_at").first()
    return membership.workspace if membership else None

class RegisterSerializer(serializers.Serializer):
    name = serializers.CharField(max_length=120)
    workspace = serializers.CharField(max_length=140)
    email = serializers.EmailField()
    password = serializers.CharField(min_length=10, write_only=True)

    def validate(self, attrs):
        email = attrs["email"].lower()
        candidate = User(username=email, email=email, first_name=attrs["name"])
        try:
            validate_password(attrs["password"], user=candidate)
        except DjangoValidationError as exc:
            raise serializers.ValidationError({"password": list(exc.messages)})
        attrs["email"] = email
        return attrs

    @transaction.atomic
    def create(self, validated):
        email = validated["email"].lower()
        if User.objects.filter(username=email).exists():
            raise serializers.ValidationError({"email": "An account with this email already exists."})
        user = User.objects.create_user(username=email, email=email, password=validated["password"], first_name=validated["name"])
        from django.utils.text import slugify
        from .models import Membership
        base = slugify(validated["workspace"])[:130] or "workspace"
        slug, n = base, 1
        while Workspace.objects.filter(slug=slug).exists():
            n += 1
            slug = f"{base}-{n}"
        workspace = Workspace.objects.create(name=validated["workspace"], slug=slug)
        Membership.objects.create(workspace=workspace, user=user, role="owner", title="Founder")
        return user

class UserSerializer(serializers.ModelSerializer):
    name = serializers.SerializerMethodField()
    class Meta:
        model = User
        fields = ["id", "username", "email", "first_name", "last_name", "name"]
    def get_name(self, obj):
        return obj.get_full_name() or obj.email

class WorkspaceSerializer(serializers.ModelSerializer):
    class Meta:
        model = Workspace
        fields = ["id","name","slug","plan","created_at"]

class ScopedSerializer(serializers.ModelSerializer):
    workspace = serializers.PrimaryKeyRelatedField(read_only=True)
    class Meta:
        fields = "__all__"

    def validate(self, attrs):
        attrs = super().validate(attrs)
        workspace = current_workspace(self)
        if workspace is None:
            raise serializers.ValidationError("A workspace membership is required.")
        for field in ("client", "project", "task"):
            related = attrs.get(field, getattr(self.instance, field, None) if self.instance else None)
            if related is None:
                continue
            if hasattr(related, "workspace_id") and related.workspace_id != workspace.id:
                raise serializers.ValidationError({field: "This record does not belong to your workspace."})
            if field == "project" and related.workspace_id != workspace.id:
                raise serializers.ValidationError({field: "This project does not belong to your workspace."})
        if "assignee" in attrs and attrs["assignee"] and not attrs["assignee"].memberships.filter(workspace=workspace).exists():
            raise serializers.ValidationError({"assignee": "This user is not a member of your workspace."})

        # A time entry must never combine a task from one project with another project.
        if self.Meta.model is TimeEntry:
            project = attrs.get("project", getattr(self.instance, "project", None))
            task = attrs.get("task", getattr(self.instance, "task", None))
            if task and project and task.project_id != project.id:
                raise serializers.ValidationError({"task": "The selected task must belong to the selected project."})
            if attrs.get("minutes", getattr(self.instance, "minutes", 1)) < 1:
                raise serializers.ValidationError({"minutes": "A time entry must contain at least one minute."})

        if self.Meta.model is Project:
            budget = attrs.get("budget", getattr(self.instance, "budget", 0))
            progress = attrs.get("progress", getattr(self.instance, "progress", 0))
            if budget < 0:
                raise serializers.ValidationError({"budget": "Budget cannot be negative."})
            if progress > 100:
                raise serializers.ValidationError({"progress": "Progress must be between 0 and 100."})

        if self.Meta.model is Lead:
            value = attrs.get("value", getattr(self.instance, "value", 0))
            if value < 0:
                raise serializers.ValidationError({"value": "Opportunity value cannot be negative."})

        if self.Meta.model is Invoice:
            amount = attrs.get("amount", getattr(self.instance, "amount", 0))
            client = attrs.get("client", getattr(self.instance, "client", None))
            project = attrs.get("project", getattr(self.instance, "project", None))
            if amount < 0:
                raise serializers.ValidationError({"amount": "Invoice amount cannot be negative."})
            if project and client and project.client_id and project.client_id != client.id:
                raise serializers.ValidationError({"client": "The selected client does not match the selected project's client."})

        return attrs

class ClientSerializer(ScopedSerializer):
    class Meta(ScopedSerializer.Meta):
        model = Client

class LeadSerializer(ScopedSerializer):
    value = serializers.DecimalField(max_digits=12, decimal_places=2, min_value=0)
    owner_name = serializers.CharField(source="owner.get_full_name", read_only=True)
    class Meta(ScopedSerializer.Meta):
        model = Lead

class ProjectSerializer(ScopedSerializer):
    budget = serializers.DecimalField(max_digits=12, decimal_places=2, min_value=0)
    progress = serializers.IntegerField(min_value=0, max_value=100)
    client_name = serializers.CharField(source="client.name", read_only=True, default="")
    task_count = serializers.IntegerField(source="tasks.count", read_only=True)
    class Meta(ScopedSerializer.Meta):
        model = Project

class TaskSerializer(ScopedSerializer):
    project_name = serializers.CharField(source="project.name", read_only=True)
    assignee_name = serializers.CharField(source="assignee.get_full_name", read_only=True, default="")

    def validate_assignee(self, value):
        request = self.context.get("request")
        if request and request.user.is_authenticated:
            membership = request.user.memberships.order_by("joined_at").first()
            if membership and membership.role == "member" and value != request.user:
                raise serializers.ValidationError("Members cannot assign tasks to other people or remove their own assignment.")
        return value

    class Meta(ScopedSerializer.Meta):
        model = Task

class ProjectScopedSerializer(serializers.ModelSerializer):
    def validate_project(self, value):
        workspace = current_workspace(self)
        if workspace is None or value.workspace_id != workspace.id:
            raise serializers.ValidationError("This project does not belong to your workspace.")
        return value

class MilestoneSerializer(ProjectScopedSerializer):
    project_name = serializers.CharField(source="project.name", read_only=True)

    class Meta:
        model = Milestone
        fields = "__all__"

class DeliverableSerializer(ProjectScopedSerializer):
    project_name = serializers.CharField(source="project.name", read_only=True)

    class Meta:
        model = Deliverable
        fields = "__all__"

class InvoiceSerializer(ScopedSerializer):
    amount = serializers.DecimalField(max_digits=12, decimal_places=2, min_value=0)
    client_name = serializers.CharField(source="client.name", read_only=True, default="")
    project_name = serializers.CharField(source="project.name", read_only=True, default="")
    class Meta(ScopedSerializer.Meta):
        model = Invoice

class TimeEntrySerializer(ScopedSerializer):
    minutes = serializers.IntegerField(min_value=1)
    user = serializers.PrimaryKeyRelatedField(read_only=True)
    user_name = serializers.CharField(source="user.get_full_name", read_only=True)

    class Meta(ScopedSerializer.Meta):
        model = TimeEntry

class MessageSerializer(ProjectScopedSerializer):
    project_name = serializers.CharField(source="project.name", read_only=True)
    sender_name = serializers.CharField(source="sender.get_full_name", read_only=True)
    class Meta:
        model = Message
        fields = "__all__"
        read_only_fields = ["sender","created_at"]

class ActivitySerializer(serializers.ModelSerializer):
    actor_name = serializers.CharField(source="actor.get_full_name", read_only=True, default="")
    class Meta:
        model = ActivityLog
        fields = "__all__"


class ContactInquirySerializer(serializers.ModelSerializer):
    name = serializers.CharField(max_length=140, trim_whitespace=True)
    email = serializers.EmailField(max_length=254)
    message = serializers.CharField(max_length=5000, trim_whitespace=True)
    class Meta:
        model = ContactInquiry
        fields = ["id", "name", "email", "company", "interest", "message", "status", "created_at"]
        read_only_fields = ["id", "status", "created_at"]


class MembershipSerializer(serializers.ModelSerializer):
    full_name = serializers.SerializerMethodField()
    email = serializers.EmailField(source="user.email", read_only=True)

    class Meta:
        model = Membership
        fields = ["id", "user", "full_name", "email", "role", "title", "joined_at"]
        read_only_fields = fields

    def get_full_name(self, obj):
        return obj.user.get_full_name() or obj.user.email
