import { ContentSection } from "@canonical/maas-react-components";
import { Notification } from "@canonical/react-components";

import VaultSettings from "./VaultSettings";

import { useSystemInfo } from "@/app/api/query/system";
import PageContent from "@/app/base/components/PageContent";
import Spinner from "@/app/base/components/Spinner";
import { useWindowTitle } from "@/app/base/hooks";

const SecretStorage = (): React.ReactElement => {
  const systemInfo = useSystemInfo();
  useWindowTitle("Secret storage");

  if (systemInfo.isPending) {
    return <Spinner text="Loading..." />;
  }

  return (
    <PageContent>
      <ContentSection variant="narrow">
        <ContentSection.Title className="section-header__title">
          Secret storage
        </ContentSection.Title>
        <ContentSection.Content>
          {systemInfo.isError ? (
            <Notification
              severity="negative"
              title="Error while fetching system information"
            >
              {systemInfo.error.message}
            </Notification>
          ) : (
            <VaultSettings />
          )}
        </ContentSection.Content>
      </ContentSection>
    </PageContent>
  );
};

export default SecretStorage;
