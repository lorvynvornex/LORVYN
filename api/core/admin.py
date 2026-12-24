from django.contrib import admin
from .models import Workspace, Membership, Client, Lead, Project, ProjectMember, Task, Milestone, Deliverable, Invoice, TimeEntry, Message, ActivityLog, ContactInquiry

@admin.register(Workspace)
class WorkspaceAdmin(admin.ModelAdmin):
    list_display = ("name","slug","plan","created_at")
    search_fields = ("name","slug")

for model in [Membership,Client,Lead,Project,ProjectMember,Task,Milestone,Deliverable,Invoice,TimeEntry,Message,ActivityLog,ContactInquiry]:
    admin.site.register(model)
