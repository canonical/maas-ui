import type { ReactElement } from "react";

import { useCompleteIntro } from "@/app/api/query/auth";
import ModelActionForm from "@/app/base/components/ModelActionForm";
import { useModal } from "@/app/base/modal-context";
import { setCookie } from "@/app/utils";

export enum Labels {
  Skip = "Skip user setup",
}

const SkipUserSetup = (): ReactElement => {
  const completeIntro = useCompleteIntro();
  const { closeModal } = useModal();

  return (
    <ModelActionForm
      aria-label={Labels.Skip}
      errors={completeIntro.error}
      initialValues={{}}
      message={
        <>
          <p>Are you sure you want to skip your user setup?</p>
          <p>
            You will still be able to manage your SSH keys in your user
            preferences.
          </p>
        </>
      }
      modelType="user setup"
      onCancel={closeModal}
      onSubmit={() => {
        setCookie("skipintro", "true");
        completeIntro.mutate({}, { onSuccess: closeModal });
      }}
      saved={completeIntro.isSuccess}
      saving={completeIntro.isPending}
      submitAppearance="positive"
      submitLabel={Labels.Skip}
    />
  );
};

export default SkipUserSetup;
