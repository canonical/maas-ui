import { useDispatch, useSelector } from "react-redux";
import * as Yup from "yup";

import ConnectivityCard from "./ConnectivityCard";
import NameCard from "./NameCard";
import SkipMaasSetup, {
  Labels as SkipMaasSetupLabels,
} from "./SkipMaasSetup/SkipMaasSetup";
import type { MaasIntroValues } from "./types";

import { useGetCurrentUser } from "@/app/api/query/auth";
import FormikForm from "@/app/base/components/FormikForm";
import { useFetchActions } from "@/app/base/hooks";
import { useModal } from "@/app/base/modal-context";
import urls from "@/app/base/urls";
import { UrlSchema } from "@/app/base/validation";
import IntroSection from "@/app/intro/components/IntroSection";
import { configActions } from "@/app/store/config";
import configSelectors from "@/app/store/config/selectors";
import { repositoryActions } from "@/app/store/packagerepository";
import repoSelectors from "@/app/store/packagerepository/selectors";

export enum Labels {
  SubmitLabel = "Save and continue",
}

export const MaasIntroSchema = Yup.object()
  .shape({
    httpProxy: UrlSchema,
    mainArchiveUrl: UrlSchema.required("Ubuntu archive is required."),
    name: Yup.string().required("MAAS name is required"),
    portsArchiveUrl: UrlSchema.required(
      "Ubuntu extra architectures is required."
    ),
    upstreamDns: Yup.string(),
  })
  .defined();

const MaasIntro = (): React.ReactElement => {
  const dispatch = useDispatch();
  const httpProxy = useSelector(configSelectors.httpProxy);
  const maasName = useSelector(configSelectors.maasName);
  const upstreamDns = useSelector(configSelectors.upstreamDns);
  const configErrors = useSelector(configSelectors.errors);
  const configLoading = useSelector(configSelectors.loading);
  const configSaved = useSelector(configSelectors.saved);
  const configSaving = useSelector(configSelectors.saving);
  const reposErrors = useSelector(repoSelectors.errors);
  const reposLoading = useSelector(repoSelectors.loading);
  const reposSaving = useSelector(repoSelectors.saving);
  const mainArchive = useSelector(repoSelectors.mainArchive);
  const portsArchive = useSelector(repoSelectors.portsArchive);
  const { openModal } = useModal();

  const user = useGetCurrentUser();

  useFetchActions([repositoryActions.fetch]);

  const errors = {
    ...(configErrors && typeof configErrors === "object" ? configErrors : {}),
    ...(reposErrors && typeof reposErrors === "object" ? reposErrors : {}),
  };
  const loading = user.isLoading || configLoading || reposLoading;
  const saving = configSaving || reposSaving;
  return (
    <IntroSection loading={loading}>
      <>
        <FormikForm<MaasIntroValues>
          allowUnchanged
          cleanup={configActions.cleanup}
          errors={errors}
          initialValues={{
            httpProxy: httpProxy || "",
            mainArchiveUrl: mainArchive?.url || "",
            name: maasName || "",
            portsArchiveUrl: portsArchive?.url || "",
            upstreamDns: upstreamDns || "",
          }}
          onSaveAnalytics={{
            action: "Saved",
            category: "Intro",
            label: "Intro form",
          }}
          onSubmit={(values) => {
            dispatch(configActions.cleanup());
            dispatch(repositoryActions.cleanup());
            dispatch(
              configActions.update({
                http_proxy: values.httpProxy,
                maas_name: values.name,
                upstream_dns: values.upstreamDns,
              })
            );
            if (mainArchive && mainArchive.url !== values.mainArchiveUrl) {
              dispatch(
                repositoryActions.update({
                  id: mainArchive.id,
                  name: mainArchive.name,
                  url: values.mainArchiveUrl,
                })
              );
            }
            if (portsArchive && portsArchive.url !== values.portsArchiveUrl) {
              dispatch(
                repositoryActions.update({
                  id: portsArchive.id,
                  name: portsArchive.name,
                  url: values.portsArchiveUrl,
                })
              );
            }
          }}
          saved={configSaved}
          savedRedirect={urls.intro.images}
          saving={saving}
          secondarySubmit={() => {
            openModal({
              component: SkipMaasSetup,
              title: SkipMaasSetupLabels.SkipSetup,
            });
          }}
          secondarySubmitLabel={SkipMaasSetupLabels.SkipSetup}
          submitLabel={Labels.SubmitLabel}
          validationSchema={MaasIntroSchema}
        >
          <NameCard />
          <ConnectivityCard />
        </FormikForm>
      </>
    </IntroSection>
  );
};

export default MaasIntro;
