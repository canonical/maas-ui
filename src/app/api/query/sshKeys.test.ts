import { HttpResponse } from "msw";

import {
  useAllSshKeys,
  useCreateSshKeys,
  useDeleteSshKey,
  useImportSshKeys,
  useListSshKeys,
} from "./sshKeys";

import type {
  ListUserSshkeysResponse,
  SshKeyImportFromSourceRequest,
  SshKeyManualUploadRequest,
} from "@/app/apiclient";
import { sshKey } from "@/testing/factories";
import { mockSshKeys, sshKeyResolvers } from "@/testing/resolvers/sshKeys";
import {
  createResolver,
  renderHookWithProviders,
  setupMockServer,
  waitFor,
} from "@/testing/utils";

const mockServer = setupMockServer(
  sshKeyResolvers.listSshKeys.handler(),
  sshKeyResolvers.createSshKey.handler(),
  sshKeyResolvers.importSshKey.handler(),
  sshKeyResolvers.deleteSshKey.handler()
);

describe("useListSshKeys", () => {
  it("should return SSH keys data", async () => {
    const { result } = renderHookWithProviders(() => useListSshKeys());
    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });
    expect(result.current.data?.items).toEqual(mockSshKeys.items);
  });
});

describe("useCreateSshKeys", () => {
  it("should create a new SSH key", async () => {
    const newSshKey: SshKeyManualUploadRequest = {
      key: "ssh-rsa aabb",
    };
    const { result } = renderHookWithProviders(() => useCreateSshKeys());
    result.current.mutate({ body: newSshKey });
    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });
  });
});

describe("useImportSshKeys", () => {
  it("should import a new SSH key", async () => {
    const newSshKey: SshKeyImportFromSourceRequest = {
      protocol: "lp",
      auth_id: "coolUsername",
    };
    const { result } = renderHookWithProviders(() => useImportSshKeys());
    result.current.mutate({ body: newSshKey });
    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });
  });
});

describe("useDeleteSshKey", () => {
  it("should delete an SSH key", async () => {
    const { result } = renderHookWithProviders(() => useDeleteSshKey());
    result.current.mutate({ path: { id: 1 } });
    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });
  });
});

// Page the results like the v3 API does: 20 per page unless the request asks
// for another size, keeping only the requested ids when it filters by id.
const pageOf = <T extends { id: number }>(items: T[], request: Request) => {
  const params = new URL(request.url).searchParams;
  const ids = params.getAll("id").map(Number);
  const matching = items.filter(
    (item) => ids.length === 0 || ids.includes(item.id)
  );
  const page = Number(params.get("page") ?? 1);
  const size = Number(params.get("size") ?? 20);
  return {
    items: matching.slice((page - 1) * size, page * size),
    total: matching.length,
  };
};

const pagedSshKeys = createResolver({
  method: "get",
  path: "users/me/sshkeys",
  data: mockSshKeys,
  error: { message: "Internal server error", code: 500, kind: "Error" },
  respond: (data: ListUserSshkeysResponse | undefined, { request }) =>
    HttpResponse.json(pageOf((data ?? mockSshKeys).items, request)),
});

describe("useAllSshKeys", () => {
  const manyKeys = Array.from({ length: 120 }, () => sshKey());

  it("returns every SSH key, not only the API's first page", async () => {
    mockServer.use(
      pagedSshKeys.handler({ items: manyKeys, total: manyKeys.length })
    );
    const { result } = renderHookWithProviders(() => useAllSshKeys());
    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });
    expect(result.current.data?.items).toEqual(manyKeys);
  });

  it("does not return a partial list when a later page fails", async () => {
    mockServer.use(
      pagedSshKeys.error(undefined, {
        when: ({ request }) =>
          new URL(request.url).searchParams.get("page") === "2",
      }),
      pagedSshKeys.handler({ items: manyKeys, total: manyKeys.length })
    );
    const { result } = renderHookWithProviders(() => useAllSshKeys());
    await waitFor(() => {
      expect(result.current.isError).toBe(true);
    });
    expect(result.current.data).toBeUndefined();
  });
});
