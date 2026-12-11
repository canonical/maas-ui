import { ContentSection } from "@canonical/maas-react-components";
import { Notification } from "@canonical/react-components";

import TLSDisabled from "./TLSDisabled";
import TLSEnabled from "./TLSEnabled";

import { useSystemInfo } from "@/app/api/query/system";
import PageContent from "@/app/base/components/PageContent";
import Spinner from "@/app/base/components/Spinner";
import { useWindowTitle } from "@/app/base/hooks";

const SecurityProtocols = (): React.ReactElement => {
  const systemInfo = useSystemInfo();
  useWindowTitle("Security protocols");

  return (
    <PageContent>
      <ContentSection variant="narrow">
        <ContentSection.Title className="section-header__title">
          Security protocols
        </ContentSection.Title>
        <ContentSection.Content>
          {systemInfo.isError ? (
            <Notification
              severity="negative"
              title="Error while fetching system information"
            >
              {systemInfo.error.message}
            </Notification>
          ) : systemInfo.isPending ? (
            <Spinner text="Loading..." />
          ) : systemInfo.data?.tls_certificate ? (
            <TLSEnabled />
          ) : (
            <TLSDisabled />
          )}
        </ContentSection.Content>
      </ContentSection>
    </PageContent>
  );
};

export default SecurityProtocols;
