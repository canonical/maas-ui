import { Tooltip } from "@canonical/react-components";

import Button from "@/app/base/components/Button";
import CopyButton from "@/app/base/components/CopyButton";
import LinkButton from "@/app/base/components/LinkButton";

type Props = {
  clearDisabled?: boolean;
  clearTooltip?: string | null;
  copyValue?: string;
  deleteDisabled?: boolean;
  deleteTooltip?: string | null;
  deletePath?: string;
  editDisabled?: boolean;
  editPath?: string;
  editTooltip?: string | null;
  onClear?: () => void;
  onDelete?: () => void;
  onEdit?: () => void;
};

const TableActions = ({
  clearDisabled,
  clearTooltip,
  copyValue,
  deleteDisabled,
  deletePath,
  deleteTooltip,
  editDisabled,
  editPath,
  editTooltip,
  onClear,
  onDelete,
  onEdit,
}: Props): React.ReactElement => (
  <div>
    {copyValue && <CopyButton value={copyValue} />}
    {(editPath || onEdit) && (
      <Tooltip message={editTooltip} position="left">
        {editPath ? (
          <LinkButton
            appearance="base"
            className="is-dense u-table-cell-padding-overlap"
            data-testid="table-actions-edit"
            disabled={editDisabled}
            hasIcon
            onClick={() => {
              onEdit?.();
            }}
            to={editPath}
          >
            <i className="p-icon--edit">Edit</i>
          </LinkButton>
        ) : (
          <Button
            appearance="base"
            className="is-dense u-table-cell-padding-overlap"
            data-testid="table-actions-edit"
            disabled={editDisabled}
            hasIcon
            onClick={() => {
              onEdit?.();
            }}
            type="button"
          >
            <i className="p-icon--edit">Edit</i>
          </Button>
        )}
      </Tooltip>
    )}
    {(onDelete || deletePath) && (
      <Tooltip message={deleteTooltip} position="left">
        {deletePath ? (
          <LinkButton
            appearance="base"
            className="is-dense u-table-cell-padding-overlap"
            data-testid="table-actions-delete"
            disabled={deleteDisabled}
            hasIcon
            onClick={() => {
              onDelete?.();
            }}
            to={deletePath}
          >
            <i className="p-icon--delete">Delete</i>
          </LinkButton>
        ) : (
          <Button
            appearance="base"
            className="is-dense u-table-cell-padding-overlap"
            data-testid="table-actions-delete"
            disabled={deleteDisabled}
            hasIcon
            onClick={() => {
              onDelete?.();
            }}
            type="button"
          >
            <i className="p-icon--delete">Delete</i>
          </Button>
        )}
      </Tooltip>
    )}
    {onClear && (
      <Tooltip message={clearTooltip} position="left">
        <Button
          appearance="base"
          className="is-dense u-table-cell-padding-overlap"
          data-testid="table-actions-clear"
          disabled={clearDisabled}
          hasIcon
          onClick={() => {
            onClear();
          }}
          type="button"
        >
          <i className="p-icon--close">Clear</i>
        </Button>
      </Tooltip>
    )}
  </div>
);

export default TableActions;
