from django.contrib.auth import get_user_model
from django.test import override_settings
from rest_framework import status
from rest_framework.test import APITestCase

from .models import (
    ActivityLog,
    Client,
    ContactInquiry,
    Deliverable,
    Invoice,
    Lead,
    Membership,
    Message,
    Milestone,
    Project,
    Task,
    TimeEntry,
    Workspace,
)

User = get_user_model()


class WorkspaceAPITests(APITestCase):
    def setUp(self):
        self.owner = User.objects.create_user(
            username="owner@lorvyn.test",
            email="owner@lorvyn.test",
            password="OwnerPassword!2026",
        )
        self.workspace = Workspace.objects.create(name="Northstar Studio", slug="northstar-test")
        Membership.objects.create(workspace=self.workspace, user=self.owner, role="owner")

        self.client_record = Client.objects.create(
            workspace=self.workspace,
            name="Lena Foster",
            company="Aether Studio",
            email="lena@aether.test",
        )
        self.project = Project.objects.create(
            workspace=self.workspace,
            client=self.client_record,
            name="Aether Brand System",
            code="AE-TEST",
            budget="18000.00",
            progress=40,
        )
        self.task = Task.objects.create(
            workspace=self.workspace,
            project=self.project,
            title="Prepare review deck",
            status="todo",
            priority="high",
        )
        self.api = self.client
        self.api.force_authenticate(user=self.owner)

    def test_workspace_data_is_not_visible_without_authentication(self):
        self.api.force_authenticate(user=None)
        response = self.api.get("/api/projects/")
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_workspace_data_is_not_available_without_membership(self):
        outsider = User.objects.create_user(
            username="outsider@lorvyn.test",
            email="outsider@lorvyn.test",
            password="OutsiderPassword!2026",
        )
        self.api.force_authenticate(user=outsider)
        response = self.api.get("/api/projects/")
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    def test_project_list_is_scoped_to_workspace(self):
        other_workspace = Workspace.objects.create(name="Other Studio", slug="other-studio-test")
        other_client = Client.objects.create(workspace=other_workspace, name="Other Client")
        foreign_project = Project.objects.create(
            workspace=other_workspace,
            client=other_client,
            name="Private project",
            code="PRIVATE",
        )
        response = self.api.get("/api/projects/")
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        ids = [row["id"] for row in response.data["results"]]
        self.assertIn(self.project.id, ids)
        self.assertNotIn(foreign_project.id, ids)

    def test_project_crud_and_workspace_is_assigned_by_server(self):
        create = self.api.post(
            "/api/projects/",
            {
                "name": "New brand platform",
                "code": "NEW-01",
                "client": self.client_record.id,
                "status": "planning",
                "budget": "12500.00",
                "currency": "USD",
                "progress": 0,
            },
            format="json",
        )
        self.assertEqual(create.status_code, status.HTTP_201_CREATED)
        project_id = create.data["id"]
        created = Project.objects.get(pk=project_id)
        self.assertEqual(created.workspace_id, self.workspace.id)

        update = self.api.patch(
            f"/api/projects/{project_id}/",
            {"progress": 65, "status": "active"},
            format="json",
        )
        self.assertEqual(update.status_code, status.HTTP_200_OK)
        self.assertEqual(update.data["progress"], 65)

        delete = self.api.delete(f"/api/projects/{project_id}/")
        self.assertEqual(delete.status_code, status.HTTP_204_NO_CONTENT)
        self.assertFalse(Project.objects.filter(pk=project_id).exists())

    def test_foreign_project_cannot_be_read_updated_or_deleted(self):
        other_workspace = Workspace.objects.create(name="Other Studio", slug="foreign-project-test")
        foreign_project = Project.objects.create(
            workspace=other_workspace,
            name="Confidential",
            code="FOREIGN",
        )

        self.assertEqual(self.api.get(f"/api/projects/{foreign_project.id}/").status_code, status.HTTP_404_NOT_FOUND)
        self.assertEqual(
            self.api.patch(f"/api/projects/{foreign_project.id}/", {"name": "Changed"}, format="json").status_code,
            status.HTTP_404_NOT_FOUND,
        )
        self.assertEqual(self.api.delete(f"/api/projects/{foreign_project.id}/").status_code, status.HTTP_404_NOT_FOUND)
        self.assertTrue(Project.objects.filter(pk=foreign_project.id).exists())

    def test_project_cannot_link_a_client_from_another_workspace(self):
        other_workspace = Workspace.objects.create(name="Other Studio", slug="foreign-client-project-test")
        foreign_client = Client.objects.create(workspace=other_workspace, name="Foreign Client")
        response = self.api.post(
            "/api/projects/",
            {
                "name": "Invalid linked project",
                "code": "BAD-CLIENT",
                "client": foreign_client.id,
                "status": "planning",
                "budget": 1000,
                "currency": "USD",
            },
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_project_rejects_negative_budget_and_progress_over_100(self):
        negative_budget = self.api.post(
            "/api/projects/",
            {"name": "Bad budget", "code": "BAD-01", "budget": -1},
            format="json",
        )
        over_progress = self.api.post(
            "/api/projects/",
            {"name": "Bad progress", "code": "BAD-02", "progress": 101},
            format="json",
        )
        self.assertEqual(negative_budget.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertEqual(over_progress.status_code, status.HTTP_400_BAD_REQUEST)

    def test_task_update_delete_and_cross_workspace_assignment(self):
        update = self.api.patch(
            f"/api/tasks/{self.task.id}/",
            {"status": "in_progress"},
            format="json",
        )
        self.assertEqual(update.status_code, status.HTTP_200_OK)
        self.assertEqual(update.data["status"], "in_progress")

        other_workspace = Workspace.objects.create(name="Other Studio", slug="foreign-task-test")
        foreign_project = Project.objects.create(workspace=other_workspace, name="Foreign", code="F-TASK")
        foreign_task = Task.objects.create(workspace=other_workspace, project=foreign_project, title="Private task")
        rejected = self.api.post(
            "/api/tasks/",
            {"project": foreign_project.id, "title": "Cross-tenant", "status": "todo", "priority": "medium"},
            format="json",
        )
        self.assertEqual(rejected.status_code, status.HTTP_400_BAD_REQUEST)

        self.assertEqual(self.api.delete(f"/api/tasks/{foreign_task.id}/").status_code, status.HTTP_404_NOT_FOUND)
        self.assertEqual(self.api.delete(f"/api/tasks/{self.task.id}/").status_code, status.HTTP_204_NO_CONTENT)

    def test_client_crud_delete(self):
        created = self.api.post(
            "/api/clients/",
            {"name": "Jordan Ellis", "company": "Fieldwork", "email": "jordan@fieldwork.test", "status": "active"},
            format="json",
        )
        self.assertEqual(created.status_code, status.HTTP_201_CREATED)
        client_id = created.data["id"]
        self.assertEqual(self.api.patch(f"/api/clients/{client_id}/", {"phone": "+1 202 555 0100"}, format="json").status_code, status.HTTP_200_OK)
        self.assertEqual(self.api.delete(f"/api/clients/{client_id}/").status_code, status.HTTP_204_NO_CONTENT)

    def test_lead_crud_delete(self):
        created = self.api.post(
            "/api/leads/",
            {"name": "Olivia Chen", "company": "Arc & Anchor", "email": "olivia@arc.test", "stage": "new", "value": "18500", "source": "Referral"},
            format="json",
        )
        self.assertEqual(created.status_code, status.HTTP_201_CREATED)
        lead_id = created.data["id"]
        self.assertEqual(self.api.patch(f"/api/leads/{lead_id}/", {"stage": "qualified"}, format="json").status_code, status.HTTP_200_OK)
        self.assertEqual(self.api.delete(f"/api/leads/{lead_id}/").status_code, status.HTTP_204_NO_CONTENT)

    def test_invoice_crud_delete_and_cross_workspace_links(self):
        created = self.api.post(
            "/api/invoices/",
            {"client": self.client_record.id, "project": self.project.id, "amount": "4200.00", "currency": "USD", "status": "draft"},
            format="json",
        )
        self.assertEqual(created.status_code, status.HTTP_201_CREATED)
        invoice_id = created.data["id"]
        self.assertTrue(created.data["number"].startswith("INV-"))
        self.assertEqual(self.api.patch(f"/api/invoices/{invoice_id}/", {"status": "sent"}, format="json").status_code, status.HTTP_200_OK)
        self.assertEqual(self.api.delete(f"/api/invoices/{invoice_id}/").status_code, status.HTTP_204_NO_CONTENT)

        foreign_workspace = Workspace.objects.create(name="Other Studio", slug="foreign-invoice-test")
        foreign_client = Client.objects.create(workspace=foreign_workspace, name="Foreign")
        rejected = self.api.post(
            "/api/invoices/",
            {"client": foreign_client.id, "amount": "900.00", "currency": "USD"},
            format="json",
        )
        self.assertEqual(rejected.status_code, status.HTTP_400_BAD_REQUEST)

    def test_time_entry_sets_user_and_workspace_from_session(self):
        response = self.api.post(
            "/api/time-entries/",
            {"project": self.project.id, "description": "Design review", "minutes": 45, "billable": True},
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        entry = TimeEntry.objects.get(pk=response.data["id"])
        self.assertEqual(entry.user_id, self.owner.id)
        self.assertEqual(entry.workspace_id, self.workspace.id)

    def test_time_entry_rejects_task_from_different_project(self):
        second_project = Project.objects.create(workspace=self.workspace, name="Second", code="SECOND")
        second_task = Task.objects.create(workspace=self.workspace, project=second_project, title="Other project task")
        response = self.api.post(
            "/api/time-entries/",
            {"project": self.project.id, "task": second_task.id, "description": "Mismatched", "minutes": 30},
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_deliverables_are_scoped_and_approval_actions_work(self):
        deliverable = Deliverable.objects.create(project=self.project, title="Homepage V2", status="in_review")
        approved = self.api.post(f"/api/deliverables/{deliverable.id}/approve/", {}, format="json")
        self.assertEqual(approved.status_code, status.HTTP_200_OK)
        deliverable.refresh_from_db()
        self.assertEqual(deliverable.status, "approved")
        self.assertIsNotNone(deliverable.approved_at)

        changes = self.api.post(
            f"/api/deliverables/{deliverable.id}/request_changes/",
            {"feedback": "Please adjust the mobile type scale."},
            format="json",
        )
        self.assertEqual(changes.status_code, status.HTTP_200_OK)
        deliverable.refresh_from_db()
        self.assertEqual(deliverable.status, "changes_requested")
        self.assertEqual(deliverable.feedback, "Please adjust the mobile type scale.")

    def test_messages_are_scoped_to_projects_in_workspace(self):
        message = Message.objects.create(project=self.project, sender=self.owner, body="Internal note")
        response = self.api.get("/api/messages/")
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn(message.id, [row["id"] for row in response.data["results"]])

        other_workspace = Workspace.objects.create(name="Other Studio", slug="foreign-message-test")
        foreign_project = Project.objects.create(workspace=other_workspace, name="Foreign", code="MSG-FOREIGN")
        forbidden = self.api.post(
            "/api/messages/",
            {"project": foreign_project.id, "body": "Cross workspace"},
            format="json",
        )
        self.assertEqual(forbidden.status_code, status.HTTP_400_BAD_REQUEST)

    def test_dashboard_metrics_are_workspace_scoped(self):
        Invoice.objects.create(workspace=self.workspace, client=self.client_record, project=self.project, amount="3000", status="paid")
        Task.objects.create(workspace=self.workspace, project=self.project, title="Completed", status="done")
        other_workspace = Workspace.objects.create(name="Other Studio", slug="dashboard-foreign-test")
        foreign_project = Project.objects.create(workspace=other_workspace, name="Other Project", code="DASH-FOREIGN")
        Invoice.objects.create(workspace=other_workspace, amount="99000", status="paid")
        Task.objects.create(workspace=other_workspace, project=foreign_project, title="Foreign task")

        response = self.api.get("/api/dashboard/")
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(float(response.data["metrics"]["revenue"]), 3000.0)
        self.assertEqual(response.data["metrics"]["active_projects"], 0)

    def test_public_contact_accepts_valid_inquiry_and_rejects_invalid_email(self):
        self.api.force_authenticate(user=None)
        valid = self.api.post(
            "/api/public/contact/",
            {"name": "Alex Morgan", "email": "alex@studio.test", "company": "Northstar", "interest": "Product walkthrough", "message": "We would like to see the platform."},
            format="json",
        )
        self.assertEqual(valid.status_code, status.HTTP_201_CREATED)
        self.assertTrue(ContactInquiry.objects.filter(email="alex@studio.test").exists())
        invalid = self.api.post(
            "/api/public/contact/",
            {"name": "Alex", "email": "not-an-email", "message": "Hello"},
            format="json",
        )
        self.assertEqual(invalid.status_code, status.HTTP_400_BAD_REQUEST)

    def test_registration_creates_user_and_owner_membership(self):
        self.api.force_authenticate(user=None)
        response = self.api.post(
            "/api/auth/register/",
            {"name": "Taylor Morgan", "workspace": "Taylor Studio", "email": "taylor@studio.test", "password": "TaylorStudio!2026"},
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        user = User.objects.get(email="taylor@studio.test")
        membership = Membership.objects.get(user=user)
        self.assertEqual(membership.role, "owner")
        self.assertEqual(membership.workspace.name, "Taylor Studio")
        self.assertIn("access", response.data)

    def test_demo_login_initializes_seeded_workspace(self):
        self.api.force_authenticate(user=None)
        response = self.api.post("/api/demo/login/", {}, format="json")
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["user"]["email"], "demo@lorvyn.app")
        self.assertTrue(Workspace.objects.filter(slug="northstar-studio").exists())

    def test_member_cannot_delete_projects_or_create_invoices(self):
        member = User.objects.create_user(username="member@lorvyn.test", password="MemberPassword!2026")
        Membership.objects.create(workspace=self.workspace, user=member, role="member")
        assigned_task = Task.objects.create(
            workspace=self.workspace,
            project=self.project,
            title="Member's assigned task",
            status="todo",
            assignee=member,
        )
        self.api.force_authenticate(user=member)
        self.assertEqual(self.api.get("/api/projects/").status_code, status.HTTP_200_OK)
        self.assertEqual(self.api.delete(f"/api/projects/{self.project.id}/").status_code, status.HTTP_403_FORBIDDEN)
        self.assertEqual(
            self.api.post("/api/invoices/", {"amount": 100, "currency": "USD"}, format="json").status_code,
            status.HTTP_403_FORBIDDEN,
        )
        self.assertEqual(
            self.api.patch(f"/api/tasks/{assigned_task.id}/", {"status": "in_progress"}, format="json").status_code,
            status.HTTP_200_OK,
        )
        self.assertEqual(
            self.api.patch(f"/api/tasks/{self.task.id}/", {"status": "in_progress"}, format="json").status_code,
            status.HTTP_403_FORBIDDEN,
        )
        self.assertEqual(
            self.api.post("/api/tasks/", {"project": self.project.id, "title": "Unassigned task"}, format="json").status_code,
            status.HTTP_403_FORBIDDEN,
        )
        self.assertEqual(
            self.api.patch(f"/api/tasks/{assigned_task.id}/", {"assignee": self.owner.id}, format="json").status_code,
            status.HTTP_400_BAD_REQUEST,
        )

    def test_member_can_only_edit_their_own_time_entries_and_messages(self):
        from .models import Message, TimeEntry

        member = User.objects.create_user(username="entry-member@lorvyn.test", password="MemberPassword!2026")
        Membership.objects.create(workspace=self.workspace, user=member, role="member")
        owner_entry = TimeEntry.objects.create(
            workspace=self.workspace,
            project=self.project,
            user=self.owner,
            minutes=30,
        )
        owner_message = Message.objects.create(project=self.project, sender=self.owner, body="Owner note")

        self.api.force_authenticate(user=member)
        created = self.api.post(
            "/api/time-entries/",
            {"project": self.project.id, "description": "My design work", "minutes": 45},
            format="json",
        )
        self.assertEqual(created.status_code, status.HTTP_201_CREATED)
        member_entry_id = created.data["id"]
        self.assertEqual(
            self.api.patch(f"/api/time-entries/{owner_entry.id}/", {"minutes": 60}, format="json").status_code,
            status.HTTP_403_FORBIDDEN,
        )
        self.assertEqual(
            self.api.patch(f"/api/time-entries/{member_entry_id}/", {"minutes": 60}, format="json").status_code,
            status.HTTP_200_OK,
        )

        created_message = self.api.post(
            "/api/messages/",
            {"project": self.project.id, "body": "Member note"},
            format="json",
        )
        self.assertEqual(created_message.status_code, status.HTTP_201_CREATED)
        self.assertEqual(
            self.api.patch(f"/api/messages/{owner_message.id}/", {"body": "Changed owner note"}, format="json").status_code,
            status.HTTP_403_FORBIDDEN,
        )
        self.assertEqual(
            self.api.patch(f"/api/messages/{created_message.data['id']}/", {"body": "Updated member note"}, format="json").status_code,
            status.HTTP_200_OK,
        )


    def test_members_list_is_scoped_to_workspace(self):
        from .models import Membership
        other = User.objects.create_user(username="other-member@lorvyn.test", email="other-member@lorvyn.test", password="OtherPassword!2026")
        other_workspace = Workspace.objects.create(name="Other Members", slug="other-members-test")
        Membership.objects.create(workspace=other_workspace, user=other, role="owner")

        response = self.api.get("/api/members/")
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data["results"]), 1)
        self.assertEqual(response.data["results"][0]["email"], self.owner.email)
