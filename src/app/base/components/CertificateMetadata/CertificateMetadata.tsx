import { Card } from "@canonical/react-ds-global";

import LabelledList from "@/app/base/components/LabelledList";
import type { CertificateMetadata as CertificateMetadataType } from "@/app/store/general/types";

type Props = {
  metadata: CertificateMetadataType;
};

const CertificateMetadata = ({ metadata }: Props): React.ReactElement => {
  return (
    <div className="grid standalone-card-grid">
      <Card className="certificate-metadata">
        <Card.Content>
          <LabelledList
            className="certificate-metadata__list u-no-margin--bottom"
            items={[
              { label: "CN", value: metadata.CN },
              {
                label: "Expiration date",
                value: metadata.expiration,
              },
              {
                label: "Fingerprint",
                value: metadata.fingerprint,
              },
            ]}
          />
        </Card.Content>
      </Card>
    </div>
  );
};

export default CertificateMetadata;
