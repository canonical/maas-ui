import { useMemo, type ReactElement } from "react";

import { ContentSection, MainToolbar } from "@canonical/maas-react-components";
import {
  Notification as NotificationBanner,
  Tooltip,
} from "@canonical/react-components";

import { Entitlement } from "../Groups/constants";

import ResetSingleSignOn from "./components/ResetSingleSignOn";
import SingleSignOnForm from "./components/SingleSignOnForm";

import { useActiveOauthProvider } from "@/app/api/query/auth";
import { useSystemInfo } from "@/app/api/query/system";
import Button from "@/app/base/components/Button";
import PageContent from "@/app/base/components/PageContent";
import Spinner from "@/app/base/components/Spinner";
import { useHasEntitlements, useWindowTitle } from "@/app/base/hooks";
import { useModal } from "@/app/base/modal-context";

const SingleSignOn = (): ReactElement => {
  const { data, error, isPending } = useActiveOauthProvider();
  const { openModal } = useModal();
  const systemInfo = useSystemInfo();
  const { allowed: canEdit } = useHasEntitlements([
    Entitlement.CAN_EDIT_IDENTITIES,
  ]);

  const queryData = useMemo(() => {
    if (error && error?.code === 404) {
      return undefined;
    }

    return data;
  }, [data, error]);

  useWindowTitle("OIDC/Single sign-on");

  return (
    <PageContent>
      <ContentSection variant="narrow">
        <ContentSection.Header>
          <MainToolbar>
            <MainToolbar.Title>OIDC/Single sign-on</MainToolbar.Title>
            <MainToolbar.Controls>
              <Tooltip
                message={
                  !queryData
                    ? "No single sign-on provider is configured."
                    : null
                }
              >
                <Button
                  appearance="negative"
                  disabled={!queryData || !canEdit}
                  onClick={() => {
                    if (data) {
                      openModal({
                        component: ResetSingleSignOn,
                        props: { id: data?.id },
                        title: "Reset OIDC configuration",
                      });
                    }
                  }}
                >
                  Reset OIDC configuration
                </Button>
              </Tooltip>
            </MainToolbar.Controls>
          </MainToolbar>
          <ContentSection.Content>
            {isPending || systemInfo.isPending ? (
              <Spinner text="Loading..." />
            ) : // 404 errors can be excluded, as this will always happen when there is no active provider
            error && error.code != 404 ? (
              <NotificationBanner
                severity="negative"
                title="Error while fetching OIDC provider"
              >
                {error.message}
              </NotificationBanner>
            ) : systemInfo.isError ? (
              <NotificationBanner
                severity="negative"
                title="Error while fetching system information"
              >
                {systemInfo.error.message}
              </NotificationBanner>
            ) : (
              <SingleSignOnForm
                canEdit={canEdit}
                maasURL={systemInfo.data?.maas_url ?? ""}
                provider={queryData}
              />
            )}
          </ContentSection.Content>
        </ContentSection.Header>
      </ContentSection>
    </PageContent>
  );
};

export default SingleSignOn;
