import type { ReactElement } from "react";

import { useDispatch } from "react-redux";
import { useNavigate } from "react-router";

import { useGetCurrentUser } from "@/app/api/query/auth";
import ModelActionForm from "@/app/base/components/ModelActionForm";
import { useModal } from "@/app/base/modal-context";
import type { SyncNavigateFunction } from "@/app/base/types";
import urls from "@/app/base/urls";
import { useExitURL } from "@/app/intro/hooks";
import { configActions } from "@/app/store/config";
import { setCookie } from "@/app/utils";

export enum Labels {
  SkipSetup = "Skip setup",
  SkipToUserSetup = "Skip to user setup",
}

const SkipMaasSetup = (): ReactElement => {
  const dispatch = useDispatch();
  const navigate: SyncNavigateFunction = useNavigate();
  const exitURL = useExitURL();
  const user = useGetCurrentUser();
  const { closeModal } = useModal();
  const completedIntro = user.data?.statistics?.completed_intro;

  return (
    <ModelActionForm
      aria-label={Labels.SkipSetup}
      initialValues={{}}
      message={
        <>
          <p>Are you sure you want to skip the initial MAAS setup?</p>
          <p>
            You will still be able to find all configuration options in the
            Settings and Images tabs.
          </p>
        </>
      }
      modelType="setup"
      onCancel={closeModal}
      onSubmit={() => {
        dispatch(configActions.update({ completed_intro: true }));
        setCookie("skipsetupintro", "true");
        closeModal();
        navigate({ pathname: completedIntro ? exitURL : urls.intro.user });
      }}
      submitAppearance="positive"
      submitLabel={completedIntro ? Labels.SkipSetup : Labels.SkipToUserSetup}
    />
  );
};

export default SkipMaasSetup;
