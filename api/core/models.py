from django.conf import settings
from django.db import models
from django.utils import timezone
import uuid

class Workspace(models.Model):
    name = models.CharField(max_length=140)
    slug = models.SlugField(max_length=160, unique=True)
    plan = models.CharField(max_length=32, default="studio")
    created_at = models.DateTimeField(auto_now_add=True)
    def __str__(self): return self.name

class Membership(models.Model):
    ROLE_CHOICES = [("owner","Owner"),("admin","Admin"),("manager","Manager"),("member","Member"),("client","Client")]
    workspace = models.ForeignKey(Workspace, on_delete=models.CASCADE, related_name="memberships")
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="memberships")
    role = models.CharField(max_length=16, choices=ROLE_CHOICES, default="member")
    title = models.CharField(max_length=100, blank=True)
    joined_at = models.DateTimeField(auto_now_add=True)
    class Meta:
        unique_together = ("workspace", "user")

class Client(models.Model):
    workspace = models.ForeignKey(Workspace, on_delete=models.CASCADE, related_name="clients")
    name = models.CharField(max_length=160)
    company = models.CharField(max_length=160, blank=True)
    email = models.EmailField(blank=True)
    phone = models.CharField(max_length=48, blank=True)
    website = models.URLField(blank=True)
    status = models.CharField(max_length=24, default="active")
    notes = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    class Meta: ordering = ["name"]
    def __str__(self): return self.company or self.name

class Lead(models.Model):
    STAGES = [("new","New"),("qualified","Qualified"),("proposal","Proposal"),("negotiation","Negotiation"),("won","Won"),("lost","Lost")]
    workspace = models.ForeignKey(Workspace, on_delete=models.CASCADE, related_name="leads")
    name = models.CharField(max_length=160)
    company = models.CharField(max_length=160, blank=True)
    email = models.EmailField(blank=True)
    source = models.CharField(max_length=80, blank=True)
    stage = models.CharField(max_length=20, choices=STAGES, default="new")
    value = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    owner = models.ForeignKey(settings.AUTH_USER_MODEL, null=True, blank=True, on_delete=models.SET_NULL)
    created_at = models.DateTimeField(auto_now_add=True)

class Project(models.Model):
    STATUSES = [("planning","Planning"),("active","Active"),("review","In review"),("on_hold","On hold"),("completed","Completed")]
    workspace = models.ForeignKey(Workspace, on_delete=models.CASCADE, related_name="projects")
    client = models.ForeignKey(Client, null=True, blank=True, on_delete=models.SET_NULL, related_name="projects")
    name = models.CharField(max_length=180)
    code = models.CharField(max_length=24, blank=True)
    description = models.TextField(blank=True)
    status = models.CharField(max_length=20, choices=STATUSES, default="planning")
    budget = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    currency = models.CharField(max_length=3, default="USD")
    start_date = models.DateField(null=True, blank=True)
    due_date = models.DateField(null=True, blank=True)
    progress = models.PositiveSmallIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    class Meta: ordering = ["-updated_at"]
    def __str__(self): return self.name

class ProjectMember(models.Model):
    project = models.ForeignKey(Project, on_delete=models.CASCADE, related_name="project_members")
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    role = models.CharField(max_length=80, blank=True)
    class Meta: unique_together = ("project", "user")

class Task(models.Model):
    STATUSES = [("todo","To do"),("in_progress","In progress"),("review","In review"),("done","Done")]
    PRIORITIES = [("low","Low"),("medium","Medium"),("high","High"),("urgent","Urgent")]
    workspace = models.ForeignKey(Workspace, on_delete=models.CASCADE, related_name="tasks")
    project = models.ForeignKey(Project, on_delete=models.CASCADE, related_name="tasks")
    title = models.CharField(max_length=220)
    description = models.TextField(blank=True)
    status = models.CharField(max_length=20, choices=STATUSES, default="todo")
    priority = models.CharField(max_length=12, choices=PRIORITIES, default="medium")
    assignee = models.ForeignKey(settings.AUTH_USER_MODEL, null=True, blank=True, on_delete=models.SET_NULL)
    due_date = models.DateField(null=True, blank=True)
    position = models.PositiveIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    class Meta: ordering = ["position", "due_date"]

class Milestone(models.Model):
    project = models.ForeignKey(Project, on_delete=models.CASCADE, related_name="milestones")
    title = models.CharField(max_length=180)
    description = models.TextField(blank=True)
    due_date = models.DateField(null=True, blank=True)
    status = models.CharField(max_length=20, default="upcoming")
    position = models.PositiveIntegerField(default=0)

class Deliverable(models.Model):
    STATUSES = [("draft","Draft"),("in_review","In review"),("changes_requested","Changes requested"),("approved","Approved")]
    project = models.ForeignKey(Project, on_delete=models.CASCADE, related_name="deliverables")
    title = models.CharField(max_length=180)
    description = models.TextField(blank=True)
    file_url = models.URLField(blank=True)
    version = models.PositiveIntegerField(default=1)
    status = models.CharField(max_length=24, choices=STATUSES, default="draft")
    feedback = models.TextField(blank=True)
    approved_at = models.DateTimeField(null=True, blank=True)
    updated_at = models.DateTimeField(auto_now=True)

class Invoice(models.Model):
    STATUSES = [("draft","Draft"),("sent","Sent"),("paid","Paid"),("overdue","Overdue"),("cancelled","Cancelled")]
    workspace = models.ForeignKey(Workspace, on_delete=models.CASCADE, related_name="invoices")
    client = models.ForeignKey(Client, null=True, blank=True, on_delete=models.SET_NULL)
    project = models.ForeignKey(Project, null=True, blank=True, on_delete=models.SET_NULL)
    number = models.CharField(max_length=32, default="", blank=True)
    status = models.CharField(max_length=16, choices=STATUSES, default="draft")
    amount = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    currency = models.CharField(max_length=3, default="USD")
    issue_date = models.DateField(default=timezone.localdate)
    due_date = models.DateField(null=True, blank=True)
    paid_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    def save(self, *args, **kwargs):
        if not self.number: self.number = f"INV-{timezone.now():%y%m}-{uuid.uuid4().hex[:5].upper()}"
        super().save(*args, **kwargs)

class TimeEntry(models.Model):
    workspace = models.ForeignKey(Workspace, on_delete=models.CASCADE, related_name="time_entries")
    project = models.ForeignKey(Project, on_delete=models.CASCADE, related_name="time_entries")
    task = models.ForeignKey(Task, null=True, blank=True, on_delete=models.SET_NULL)
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    description = models.CharField(max_length=220, blank=True)
    date = models.DateField(default=timezone.localdate)
    minutes = models.PositiveIntegerField(default=0)
    billable = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

class Message(models.Model):
    project = models.ForeignKey(Project, on_delete=models.CASCADE, related_name="messages")
    sender = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    body = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)
    class Meta: ordering = ["created_at"]

class ActivityLog(models.Model):
    workspace = models.ForeignKey(Workspace, on_delete=models.CASCADE, related_name="activities")
    actor = models.ForeignKey(settings.AUTH_USER_MODEL, null=True, blank=True, on_delete=models.SET_NULL)
    action = models.CharField(max_length=180)
    target_type = models.CharField(max_length=60, blank=True)
    target_id = models.PositiveIntegerField(null=True, blank=True)
    metadata = models.JSONField(default=dict, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    class Meta: ordering = ["-created_at"]


class ContactInquiry(models.Model):
    STATUS_CHOICES = [
        ("new", "New"),
        ("in_review", "In review"),
        ("responded", "Responded"),
        ("archived", "Archived"),
    ]
    name = models.CharField(max_length=140)
    email = models.EmailField()
    company = models.CharField(max_length=180, blank=True)
    interest = models.CharField(max_length=100, blank=True)
    message = models.TextField()
    status = models.CharField(max_length=16, choices=STATUS_CHOICES, default="new")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.name} — {self.interest or 'General inquiry'}"
