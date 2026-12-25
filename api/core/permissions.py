from rest_framework.permissions import SAFE_METHODS, BasePermission

from .models import Message, Task, TimeEntry


class WorkspaceRolePermission(BasePermission):
    """
    Enforce both workspace membership and role-level operations.

    Owners, admins and managers can operate on all records in their workspace.
    Members can read workspace data, update only work assigned to them, create
    their own time entries and send project messages. Client-role accounts do
    not use the internal agency API.
    """

    message = "Your workspace role does not allow this action."

    def _membership(self, user):
        return user.memberships.select_related("workspace").order_by("joined_at").first()

    def has_permission(self, request, view):
        user = request.user
        if not user or not user.is_authenticated:
            return False

        membership = self._membership(user)
        if membership is None:
            self.message = "An active workspace membership is required."
            return False

        if membership.role in {"owner", "admin", "manager"}:
            return True

        if membership.role != "member":
            self.message = "This account role does not have access to the internal workspace API."
            return False

        if request.method in SAFE_METHODS:
            return True

        model = getattr(getattr(view, "queryset", None), "model", None)
        if model in {TimeEntry, Message} and request.method == "POST":
            return True
        if model in {Task, TimeEntry, Message} and request.method in {"PUT", "PATCH"}:
            return True

        self.message = "Members can only update their assigned work, log their own time, and send project messages."
        return False

    def has_object_permission(self, request, view, obj):
        membership = self._membership(request.user)
        if membership is None:
            return False

        if membership.role in {"owner", "admin", "manager"}:
            return True

        if membership.role != "member":
            return request.method in SAFE_METHODS

        if request.method in SAFE_METHODS:
            return True

        if request.method not in {"PUT", "PATCH"}:
            return False

        if isinstance(obj, Task):
            return obj.assignee_id == request.user.id
        if isinstance(obj, TimeEntry):
            return obj.user_id == request.user.id
        if isinstance(obj, Message):
            return obj.sender_id == request.user.id
        return False
