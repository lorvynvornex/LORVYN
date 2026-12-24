from rest_framework.routers import DefaultRouter
from .views import ClientViewSet, LeadViewSet, ProjectViewSet, TaskViewSet, MilestoneViewSet, DeliverableViewSet, InvoiceViewSet, TimeEntryViewSet, MessageViewSet, ActivityViewSet

router = DefaultRouter()
router.register("clients", ClientViewSet)
router.register("leads", LeadViewSet)
router.register("projects", ProjectViewSet)
router.register("tasks", TaskViewSet)
router.register("milestones", MilestoneViewSet)
router.register("deliverables", DeliverableViewSet)
router.register("invoices", InvoiceViewSet)
router.register("time-entries", TimeEntryViewSet)
router.register("messages", MessageViewSet)
router.register("activities", ActivityViewSet)
urlpatterns = router.urls
