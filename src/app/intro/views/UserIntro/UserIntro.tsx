import { ActionButton } from "@canonical/react-components";

import SkipUserSetup, {
  Labels as SkipUserSetupLabels,
} from "./SkipUserSetup/SkipUserSetup";

import { useCompleteIntro, useGetCurrentUser } from "@/app/api/query/auth";
import { useListSshKeys } from "@/app/api/query/sshKeys";
import Button from "@/app/base/components/Button";
import { useCycled } from "@/app/base/hooks";
import { useModal } from "@/app/base/modal-context";
import IntroCard from "@/app/intro/components/IntroCard";
import IntroSection from "@/app/intro/components/IntroSection";
import { AddSSHKey } from "@/app/preferences/views/SSHKeys/components";
import SSHKeysList from "@/app/preferences/views/SSHKeys/views";
import { formatErrors } from "@/app/utils";

export enum Labels {
  Continue = "Finish setup",
}

const UserIntro = (): React.ReactElement => {
  const { openModal } = useModal();

  const user = useGetCurrentUser();
  const eTag = user.data?.headers?.get("ETag");
  const completeIntro = useCompleteIntro();
  const { data, isPending: sshKeyLoading } = useListSshKeys();
  const [markedIntroComplete] = useCycled(completeIntro.isPending);

  const sshkeys = data?.items || [];
  const hasSSHKeys = sshkeys.length > 0;
  const errorMessage = formatErrors(
    user.isError ? user.error?.message : undefined
  );

  return (
    <IntroSection
      errors={errorMessage}
      loading={user.isLoading || sshKeyLoading}
      shouldExitIntro={
        user.data?.statistics?.completed_intro ||
        (completeIntro.isSuccess && markedIntroComplete)
      }
      windowTitle="User"
    >
      <IntroCard
        complete={hasSSHKeys}
        data-testid="sshkey-card"
        hasErrors={!!errorMessage}
        title={`SSH keys for ${user.data?.username}`}
      >
        <p>
          Add multiple keys from Launchpad and Github or enter them manually.
        </p>
        <h4>Keys</h4>
        {hasSSHKeys ? <SSHKeysList isIntro={true} /> : null}
        <AddSSHKey isIntro={true} />
      </IntroCard>
      <div className="u-align--right">
        <Button
          data-testid="skip-button"
          onClick={() => {
            openModal({
              component: SkipUserSetup,
              title: SkipUserSetupLabels.Skip,
            });
          }}
        >
          {SkipUserSetupLabels.Skip}
        </Button>
        <ActionButton
          appearance="positive"
          data-testid="continue-button"
          disabled={!hasSSHKeys}
          loading={completeIntro.isPending}
          onClick={() => {
            completeIntro.mutate({
              headers: {
                ETag: eTag,
              },
            });
          }}
          success={completeIntro.isSuccess}
        >
          {Labels.Continue}
        </ActionButton>
      </div>
    </IntroSection>
  );
};

export default UserIntro;
