from datetime import timedelta
from decimal import Decimal
from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand
from django.utils import timezone
from core.models import Workspace, Membership, Client, Lead, Project, Task, Milestone, Deliverable, Invoice, TimeEntry, Message, ActivityLog

User = get_user_model()

class Command(BaseCommand):
    help = "Create or refresh the public LORVYN demo workspace."

    def handle(self, *args, **options):
        user, created = User.objects.get_or_create(
            username="demo@lorvyn.app",
            defaults={"email":"demo@lorvyn.app","first_name":"Alex","last_name":"Morgan","is_active":True},
        )
        if created:
            user.set_password("LorvynDemo!2026")
            user.save()
        else:
            user.email = "demo@lorvyn.app"
            user.first_name = "Alex"
            user.last_name = "Morgan"
            user.is_active = True
            user.save(update_fields=["email","first_name","last_name","is_active"])

        ws, _ = Workspace.objects.get_or_create(slug="northstar-studio", defaults={"name":"Northstar Studio","plan":"studio"})
        Membership.objects.get_or_create(workspace=ws,user=user,defaults={"role":"owner","title":"Founder"})
        today = timezone.localdate()

        client_specs = [
            ("Lena Foster","Aether Studio","lena@aether.studio"),
            ("Max Turner","Morrow Goods","max@morrow.co"),
            ("Nina Park","Northline Group","nina@northline.io"),
            ("Theo Martin","Forma Labs","theo@formalabs.design"),
            ("Sara Wells","Arcwell Health","sara@arcwell.health"),
        ]
        clients = {}
        for name, company, email in client_specs:
            clients[company], _ = Client.objects.get_or_create(workspace=ws,email=email,defaults={"name":name,"company":company,"status":"active"})

        project_specs = [
            ("Aether Brand System","AE-024","Aether Studio","active",78,18400,12),
            ("Morrow Commerce","MO-018","Morrow Goods","active",56,26400,18),
            ("Northline Digital","NO-031","Northline Group","review",91,12800,5),
            ("Forma Design System","FO-012","Forma Labs","planning",18,9600,27),
            ("Arcwell Platform","AR-009","Arcwell Health","active",43,32200,36),
        ]
        projects = {}
        for name, code, client_name, state, progress, budget, due_days in project_specs:
            projects[name], _ = Project.objects.get_or_create(
                workspace=ws,code=code,
                defaults={"name":name,"client":clients[client_name],"status":state,"progress":progress,"budget":Decimal(str(budget)),"currency":"USD","start_date":today-timedelta(days=24),"due_date":today+timedelta(days=due_days),"description":f"{name} delivery workspace."},
            )

        task_specs = [
            ("Finalize homepage motion study","Aether Brand System","in_progress","high",2),
            ("Review mobile checkout states","Morrow Commerce","review","urgent",3),
            ("Prepare stakeholder handoff","Northline Digital","todo","medium",4),
            ("Map account permissions","Arcwell Platform","in_progress","medium",5),
            ("Export brand asset package","Aether Brand System","todo","low",7),
            ("Approve product photography","Morrow Commerce","done","medium",-1),
        ]
        for title, project_name, state, priority, due_days in task_specs:
            Task.objects.get_or_create(workspace=ws,project=projects[project_name],title=title,defaults={"status":state,"priority":priority,"assignee":user,"due_date":today+timedelta(days=due_days)})

        lead_specs = [
            ("Olivia Chen","Arc & Anchor","olivia@arcanchor.co","qualified",18500,"Referral"),
            ("Noah Williams","Sonder Objects","noah@sonder.io","proposal",24000,"Website"),
            ("Mia Patel","Fieldwork Co.","mia@fieldwork.co","new",12000,"LinkedIn"),
            ("Ethan Brooks","Studio Meridian","ethan@meridian.studio","negotiation",32000,"Referral"),
            ("Ava Laurent","Maison Aster","ava@aster.fr","qualified",14800,"Website"),
        ]
        for name, company, email, stage, value, source in lead_specs:
            Lead.objects.get_or_create(workspace=ws,email=email,defaults={"name":name,"company":company,"stage":stage,"value":Decimal(str(value)),"source":source,"owner":user})

        milestone_specs = [
            ("Discovery & strategy","Aether Brand System",today+timedelta(days=3),"completed"),
            ("Visual direction","Aether Brand System",today+timedelta(days=8),"in_progress"),
            ("Development handoff","Morrow Commerce",today+timedelta(days=12),"upcoming"),
        ]
        for title, project_name, due, state in milestone_specs:
            Milestone.objects.get_or_create(project=projects[project_name],title=title,defaults={"due_date":due,"status":state})

        deliverable_specs = [
            ("Homepage design — V3","Morrow Commerce","in_review"),
            ("Brand identity system","Aether Brand System","approved"),
            ("Mobile navigation prototype","Northline Digital","changes_requested"),
            ("Product icon set","Arcwell Platform","in_review"),
        ]
        for title, project_name, state in deliverable_specs:
            Deliverable.objects.get_or_create(project=projects[project_name],title=title,defaults={"status":state,"version":3,"description":"Review-ready project deliverable."})

        invoice_specs = [
            ("INV-2609-014","Aether Studio","Aether Brand System","paid",8400, -10),
            ("INV-2610-003","Morrow Goods","Morrow Commerce","sent",6600, 7),
            ("INV-2610-006","Northline Group","Northline Digital","overdue",3200, -3),
            ("INV-2610-009","Arcwell Health","Arcwell Platform","draft",11200, 14),
        ]
        for number, client_name, project_name, state, amount, due_days in invoice_specs:
            Invoice.objects.get_or_create(workspace=ws,number=number,defaults={"client":clients[client_name],"project":projects[project_name],"status":state,"amount":Decimal(str(amount)),"currency":"USD","issue_date":today-timedelta(days=5),"due_date":today+timedelta(days=due_days)})

        TimeEntry.objects.get_or_create(workspace=ws,project=projects["Aether Brand System"],user=user,description="Design direction and review",date=today,defaults={"minutes":150,"billable":True})
        Message.objects.get_or_create(project=projects["Morrow Commerce"],sender=user,body="We've uploaded the latest direction for your review.")
        ActivityLog.objects.get_or_create(workspace=ws,actor=user,action="Shared a new project update",target_type="Project",target_id=projects["Aether Brand System"].id)
        ActivityLog.objects.get_or_create(workspace=ws,actor=user,action="Created a delivery milestone",target_type="Milestone",target_id=projects["Morrow Commerce"].id)

        self.stdout.write(self.style.SUCCESS("LORVYN demo workspace is ready."))
