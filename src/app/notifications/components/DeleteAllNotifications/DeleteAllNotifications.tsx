import type { ReactElement } from "react";

import { Notification as NotificationBanner } from "@canonical/react-components";

import {
  useAllNotifications,
  useBulkDeleteNotifications,
} from "@/app/api/query/notifications";
import ModelActionForm from "@/app/base/components/ModelActionForm";
import { useModal } from "@/app/base/modal-context";

const DeleteAllNotifications = (): ReactElement => {
  const { closeModal } = useModal();
  const notifications = useAllNotifications();
  const bulkDeleteNotifications = useBulkDeleteNotifications();
  const ids = notifications.data?.items.map((item) => item.id) ?? [];

  return (
    <>
      {notifications.isError && (
        <NotificationBanner severity="negative">
          {notifications.error.message}
        </NotificationBanner>
      )}
      <ModelActionForm
        aria-label="Confirm deletion of all notifications"
        errors={bulkDeleteNotifications.error}
        initialValues={{}}
        message="Are you sure you want to delete all notifications? This action is permanent and cannot be undone."
        modelType="notification"
        onCancel={closeModal}
        onSubmit={() => {
          bulkDeleteNotifications.mutate({ query: { id: ids } });
        }}
        onSuccess={() => {
          closeModal();
        }}
        saved={bulkDeleteNotifications.isSuccess}
        saving={notifications.isPending || bulkDeleteNotifications.isPending}
        submitDisabled={notifications.isPending || ids.length === 0}
        submitLabel="Delete all"
      />
    </>
  );
};

export default DeleteAllNotifications;
