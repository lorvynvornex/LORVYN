from decimal import Decimal
from django.contrib.auth import get_user_model
from django.core.management import call_command
from django.db.models import Sum
from django.utils import timezone
from rest_framework import generics, viewsets, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.decorators import action
from rest_framework.exceptions import PermissionDenied
from .permissions import WorkspaceRolePermission
from rest_framework_simplejwt.tokens import RefreshToken
from .models import Workspace, Membership, Client, Lead, Project, Task, Milestone, Deliverable, Invoice, TimeEntry, Message, ActivityLog, ContactInquiry
from .serializers import (
    RegisterSerializer, UserSerializer, WorkspaceSerializer, ClientSerializer, LeadSerializer,
    ProjectSerializer, TaskSerializer, MilestoneSerializer, DeliverableSerializer, InvoiceSerializer,
    TimeEntrySerializer, MessageSerializer, ActivitySerializer, ContactInquirySerializer, MembershipSerializer,
)
User = get_user_model()

class PublicContactView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = ContactInquirySerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        inquiry = serializer.save()
        return Response(
            {"id": inquiry.id, "status": inquiry.status, "message": "Inquiry received."},
            status=status.HTTP_201_CREATED,
        )


class HealthView(APIView):
    permission_classes = [permissions.AllowAny]
    def get(self, request):
        return Response({"status":"ok","service":"lorvyn-api","timestamp":timezone.now()})

class RegisterView(generics.GenericAPIView):
    permission_classes = [permissions.AllowAny]
    serializer_class = RegisterSerializer
    def post(self, request):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        refresh = RefreshToken.for_user(user)
        membership = user.memberships.select_related("workspace").first()
        return Response({
            "access":str(refresh.access_token),"refresh":str(refresh),
            "user":UserSerializer(user).data,"workspace":WorkspaceSerializer(membership.workspace).data
        }, status=status.HTTP_201_CREATED)

class MeView(APIView):
    def get(self, request):
        membership = request.user.memberships.select_related("workspace").first()
        return Response({
            "user":UserSerializer(request.user).data,
            "workspace":WorkspaceSerializer(membership.workspace).data if membership else None,
            "role":membership.role if membership else None
        })

class DemoLoginView(APIView):
    permission_classes = [permissions.AllowAny]
    def post(self, request):
        call_command("seed_demo")
        user = User.objects.filter(username="demo@lorvyn.app", is_active=True).first()
        if not user:
            return Response({"detail":"Demo account could not be initialized."}, status=503)
        refresh = RefreshToken.for_user(user)
        return Response({
            "access":str(refresh.access_token),"refresh":str(refresh),
            "user":UserSerializer(user).data,
        })

def workspace_for(user):
    membership = user.memberships.select_related("workspace").order_by("joined_at").first()
    return membership.workspace if membership else None


def require_workspace(user):
    workspace = workspace_for(user)
    if workspace is None:
        raise PermissionDenied("An active workspace membership is required.")
    return workspace


class WorkspaceViewSetMixin:
    permission_classes = [WorkspaceRolePermission]

    def get_workspace(self):
        return require_workspace(self.request.user)

    def get_queryset(self):
        return self.queryset.filter(workspace=self.get_workspace())
    def perform_create(self, serializer):
        serializer.save(workspace=self.get_workspace())

class MembershipViewSet(viewsets.ReadOnlyModelViewSet):
    permission_classes = [WorkspaceRolePermission]
    queryset = Membership.objects.select_related("workspace", "user")
    serializer_class = MembershipSerializer

    def get_queryset(self):
        workspace = require_workspace(self.request.user)
        return self.queryset.filter(workspace=workspace).order_by("joined_at")


class ClientViewSet(WorkspaceViewSetMixin, viewsets.ModelViewSet):
    queryset = Client.objects.all()
    serializer_class = ClientSerializer
    search_fields = ["name","company","email"]
    filterset_fields = ["status"]

class LeadViewSet(WorkspaceViewSetMixin, viewsets.ModelViewSet):
    queryset = Lead.objects.all()
    serializer_class = LeadSerializer
    search_fields = ["name","company","email"]
    filterset_fields = ["stage","source"]
    def perform_create(self, serializer):
        serializer.save(workspace=self.get_workspace(), owner=self.request.user)

class ProjectViewSet(WorkspaceViewSetMixin, viewsets.ModelViewSet):
    queryset = Project.objects.select_related("client").prefetch_related("tasks")
    serializer_class = ProjectSerializer
    search_fields = ["name","code","client__name"]
    filterset_fields = ["status","client"]

class TaskViewSet(WorkspaceViewSetMixin, viewsets.ModelViewSet):
    queryset = Task.objects.select_related("project","assignee")
    serializer_class = TaskSerializer
    search_fields = ["title","project__name"]
    filterset_fields = ["status","priority","project","assignee"]

class MilestoneViewSet(viewsets.ModelViewSet):
    permission_classes = [WorkspaceRolePermission]
    queryset = Milestone.objects.select_related("project")
    serializer_class = MilestoneSerializer
    def get_queryset(self):
        workspace = require_workspace(self.request.user)
        return self.queryset.filter(project__workspace=workspace)

class DeliverableViewSet(viewsets.ModelViewSet):
    permission_classes = [WorkspaceRolePermission]
    queryset = Deliverable.objects.select_related("project")
    serializer_class = DeliverableSerializer
    def get_queryset(self):
        workspace = require_workspace(self.request.user)
        return self.queryset.filter(project__workspace=workspace)
    @action(detail=True, methods=["post"])
    def approve(self, request, pk=None):
        item = self.get_object()
        item.status = "approved"
        item.approved_at = timezone.now()
        item.save(update_fields=["status","approved_at","updated_at"])
        return Response(self.get_serializer(item).data)
    @action(detail=True, methods=["post"])
    def request_changes(self, request, pk=None):
        item = self.get_object()
        item.status = "changes_requested"
        item.feedback = request.data.get("feedback","")
        item.save(update_fields=["status","feedback","updated_at"])
        return Response(self.get_serializer(item).data)

class InvoiceViewSet(WorkspaceViewSetMixin, viewsets.ModelViewSet):
    queryset = Invoice.objects.select_related("client","project")
    serializer_class = InvoiceSerializer
    filterset_fields = ["status","currency"]

class TimeEntryViewSet(WorkspaceViewSetMixin, viewsets.ModelViewSet):
    queryset = TimeEntry.objects.select_related("project","task","user")
    serializer_class = TimeEntrySerializer
    def perform_create(self, serializer):
        serializer.save(workspace=self.get_workspace(), user=self.request.user)

class MessageViewSet(viewsets.ModelViewSet):
    permission_classes = [WorkspaceRolePermission]
    queryset = Message.objects.select_related("project","sender")
    serializer_class = MessageSerializer
    def get_queryset(self):
        workspace = require_workspace(self.request.user)
        return self.queryset.filter(project__workspace=workspace)
    def perform_create(self, serializer):
        serializer.save(sender=self.request.user)

class ActivityViewSet(WorkspaceViewSetMixin, viewsets.ReadOnlyModelViewSet):
    permission_classes = [WorkspaceRolePermission]
    queryset = ActivityLog.objects.select_related("actor")
    serializer_class = ActivitySerializer

class DashboardView(APIView):
    permission_classes = [WorkspaceRolePermission]
    def get(self, request):
        ws = require_workspace(request.user)
        projects = Project.objects.filter(workspace=ws)
        clients = Client.objects.filter(workspace=ws)
        invoices = Invoice.objects.filter(workspace=ws)
        tasks = Task.objects.filter(workspace=ws)
        revenue = invoices.filter(status="paid").aggregate(v=Sum("amount"))["v"] or Decimal("0")
        outstanding = invoices.exclude(status__in=["paid","cancelled"]).aggregate(v=Sum("amount"))["v"] or Decimal("0")
        return Response({
            "workspace":WorkspaceSerializer(ws).data,
            "metrics":{
                "revenue":revenue,"outstanding":outstanding,
                "active_projects":projects.filter(status="active").count(),
                "total_clients":clients.count(),
                "open_tasks":tasks.exclude(status="done").count(),
                "completion_rate":round((tasks.filter(status="done").count()/tasks.count())*100) if tasks.exists() else 0,
            },
            "projects":ProjectSerializer(projects.order_by("-updated_at")[:6],many=True).data,
            "tasks":TaskSerializer(tasks.exclude(status="done").order_by("due_date")[:8],many=True).data,
            "activity":ActivitySerializer(ActivityLog.objects.filter(workspace=ws)[:8],many=True).data,
        })
