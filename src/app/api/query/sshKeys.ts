import { useMutation, useQueryClient } from "@tanstack/react-query";

import { useWebsocketAwareQuery } from "./base";

import type { WithHeaders } from "@/app/api/utils";
import {
  fetchAllPages,
  mutationOptionsWithHeaders,
  queryOptionsWithHeaders,
} from "@/app/api/utils";
import type {
  ImportUserSshkeysData,
  CreateUserSshkeysData,
  ListUserSshkeysData,
  DeleteUserSshkeyData,
  Options,
  ListUserSshkeysError,
  ListUserSshkeysResponse,
  ListUserSshkeysResponses,
  ListUserSshkeysErrors,
  CreateUserSshkeysResponses,
  CreateUserSshkeysErrors,
  ImportUserSshkeysResponses,
  ImportUserSshkeysErrors,
  DeleteUserSshkeyResponses,
  DeleteUserSshkeyErrors,
} from "@/app/apiclient";
import {
  deleteUserSshkey,
  importUserSshkeys,
  createUserSshkeys,
  listUserSshkeys,
} from "@/app/apiclient";
import { listUserSshkeysQueryKey } from "@/app/apiclient/@tanstack/react-query.gen";

export const useListSshKeys = (options?: Options<ListUserSshkeysData>) => {
  return useWebsocketAwareQuery(
    queryOptionsWithHeaders<
      ListUserSshkeysResponses,
      ListUserSshkeysErrors,
      ListUserSshkeysData
    >(options, listUserSshkeys, listUserSshkeysQueryKey(options))
  );
};

/**
 * Fetches every SSH key of the current user, for lists that need all of them
 * rather than one page.
 */
export const useAllSshKeys = () =>
  useWebsocketAwareQuery<
    WithHeaders<ListUserSshkeysResponse>,
    ListUserSshkeysError
  >({
    queryKey: [...listUserSshkeysQueryKey({ query: {} }), "all"],
    queryFn: ({ signal }) =>
      fetchAllPages(async (page, size) => {
        const { data, response } = await listUserSshkeys({
          query: { page, size },
          signal,
          throwOnError: true,
        });
        return { ...data, headers: response.headers };
      }),
  });

export const useCreateSshKeys = (
  mutationOptions?: Options<CreateUserSshkeysData>
) => {
  const queryClient = useQueryClient();
  return useMutation({
    ...mutationOptionsWithHeaders<
      CreateUserSshkeysResponses,
      CreateUserSshkeysErrors,
      CreateUserSshkeysData
    >(mutationOptions, createUserSshkeys),
    onSuccess: () => {
      return queryClient.invalidateQueries({
        queryKey: listUserSshkeysQueryKey(),
      });
    },
  });
};

export const useImportSshKeys = (
  mutationOptions?: Options<ImportUserSshkeysData>
) => {
  const queryClient = useQueryClient();
  return useMutation({
    ...mutationOptionsWithHeaders<
      ImportUserSshkeysResponses,
      ImportUserSshkeysErrors,
      ImportUserSshkeysData
    >(mutationOptions, importUserSshkeys),
    onSuccess: () => {
      return queryClient.invalidateQueries({
        queryKey: listUserSshkeysQueryKey(),
      });
    },
  });
};

export const useDeleteSshKey = (
  mutationOptions?: Options<DeleteUserSshkeyData>
) => {
  const queryClient = useQueryClient();
  return useMutation({
    ...mutationOptionsWithHeaders<
      DeleteUserSshkeyResponses,
      DeleteUserSshkeyErrors,
      DeleteUserSshkeyData
    >(mutationOptions, deleteUserSshkey),
    onSuccess: () => {
      return queryClient.invalidateQueries({
        queryKey: listUserSshkeysQueryKey(),
      });
    },
  });
};
