import { HttpResponse } from "msw";

import {
  useAddGroupEntitlement,
  useAllGroups,
  useCreateGroup,
  useDeleteGroup,
  useGetGroup,
  useGroupEntitlements,
  useGroupMembers,
  useGroups,
  useAddGroupMembers,
  useUpdateGroup,
  useRemoveGroupMembers,
  useRemoveGroupEntitlements,
} from "@/app/api/query/groups";
import type {
  EntitlementRequest,
  ListGroupsResponse,
  ListGroupsStatisticsResponse,
  UserGroupRequest,
} from "@/app/apiclient";
import { Entitlement } from "@/app/settings/views/UserManagement/views/Groups/constants";
import { group, groupStatistics } from "@/testing/factories/groups";
import {
  groupsResolvers,
  mockGroupEntitlements,
  mockGroupMembers,
  mockGroups,
  mockGroupStatistics,
} from "@/testing/resolvers/groups";
import {
  createResolver,
  renderHookWithProviders,
  setupMockServer,
  waitFor,
} from "@/testing/utils";

const mockServer = setupMockServer(
  groupsResolvers.listGroups.handler(),
  groupsResolvers.listGroupsStatistics.handler(),
  groupsResolvers.getGroup.handler(),
  groupsResolvers.createGroup.handler(),
  groupsResolvers.updateGroup.handler(),
  groupsResolvers.deleteGroup.handler(),
  groupsResolvers.listGroupEntitlements.handler(),
  groupsResolvers.addGroupEntitlement.handler(),
  groupsResolvers.removeGroupEntitlement.handler(),
  groupsResolvers.listGroupMembers.handler(),
  groupsResolvers.addGroupMember.handler(),
  groupsResolvers.removeGroupMember.handler()
);

describe("useGroups", () => {
  it("should return groups data", async () => {
    const { result } = renderHookWithProviders(() => useGroups());
    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });
    expect(result.current.data).toMatchObject(mockGroups);
  });
});

describe("useGroupStatistics", () => {
  it("should return group statistics", async () => {
    const { result } = renderHookWithProviders(() =>
      useGroups({ query: { id: [1, 2, 3] } })
    );

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });
    [0, 1, 2].forEach((i) => {
      expect(result.current.data?.items[i].statistics).toMatchObject(
        mockGroupStatistics.items[i]
      );
    });
  });
});

describe("useGetGroup", () => {
  it("should return the correct group", async () => {
    const expectedGroup = mockGroups.items[0];
    const { result } = renderHookWithProviders(() =>
      useGetGroup({ path: { group_id: expectedGroup.id } })
    );
    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });
    expect(result.current.data).toMatchObject(expectedGroup);
  });

  it("should return error for non existing group", async () => {
    const { result } = renderHookWithProviders(() =>
      useGetGroup({ path: { group_id: 999 } })
    );
    await waitFor(() => {
      expect(result.current.isError).toBe(true);
    });
  });
});

describe("useCreateGroup", () => {
  it("should create a group successfully", async () => {
    const newGroup: UserGroupRequest = {
      name: "New Group",
      description: "This is a test group",
    };
    const { result } = renderHookWithProviders(() => useCreateGroup());
    result.current.mutate({ body: newGroup });
    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });
    expect(result.current.data).toMatchObject({ id: 1 });
  });
});

describe("useUpdateGroup", () => {
  it("should update a group successfully", async () => {
    const updatedGroup: UserGroupRequest = {
      name: "Updated Group",
      description: "This is an updated test group",
    };
    const { result } = renderHookWithProviders(() => useUpdateGroup());
    result.current.mutate({ body: updatedGroup, path: { group_id: 1 } });
    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });
  });
});

describe("useDeleteGroup", () => {
  it("should delete a group successfully", async () => {
    const { result } = renderHookWithProviders(() => useDeleteGroup());
    result.current.mutate({ path: { group_id: 1 } });
    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });
  });
});

describe("useGroupEntitlements", () => {
  it("should return group entitlement data", async () => {
    const { result } = renderHookWithProviders(() =>
      useGroupEntitlements({ path: { group_id: 1 } })
    );
    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });
    expect(result.current.data).toMatchObject(mockGroupEntitlements);
  });
});

describe("useAddGroupEntitlement", () => {
  it("should create a group entitlement successfully", async () => {
    const newEntitlement: EntitlementRequest = {
      entitlement: Entitlement.CAN_VIEW_MACHINES,
      resource_id: 0,
      resource_type: "maas",
    };
    const { result } = renderHookWithProviders(() => useAddGroupEntitlement());
    result.current.mutate({
      body: newEntitlement,
      path: {
        group_id: 1,
      },
    });
    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });
    expect(result.current.data).toMatchObject({ id: 1 });
  });
});

describe("useRemoveGroupEntitlements", () => {
  it("should delete a group entitlement successfully", async () => {
    const { result } = renderHookWithProviders(() =>
      useRemoveGroupEntitlements()
    );
    result.current.mutate({
      path: { group_id: 1 },
      body: {
        items: [
          {
            resource_type: "maas",
            resource_id: 0,
            entitlement: Entitlement.CAN_VIEW_MACHINES,
          },
        ],
      },
    });
    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });
  });
});

describe("useGroupMembers", () => {
  it("should return group members data", async () => {
    const { result } = renderHookWithProviders(() =>
      useGroupMembers({ path: { group_id: 1 } })
    );
    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });
    expect(result.current.data).toMatchObject(mockGroupMembers);
  });
});

describe("useAddGroupMembers", () => {
  it("should add a group member successfully", async () => {
    const { result } = renderHookWithProviders(() => useAddGroupMembers());
    result.current.mutate({
      body: { user_ids: [1] },
      path: { group_id: 1 },
    });
    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });
  });
});

describe("useRemoveGroupMembers", () => {
  it("should remove a group member successfully", async () => {
    const { result } = renderHookWithProviders(() => useRemoveGroupMembers());
    result.current.mutate({
      path: { group_id: 1 },
      query: {
        id: [1],
      },
    });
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

const pagedGroups = createResolver({
  method: "get",
  path: "groups",
  data: mockGroups,
  error: { message: "Internal server error", code: 500, kind: "Error" },
  respond: (data: ListGroupsResponse | undefined, { request }) =>
    HttpResponse.json(pageOf((data ?? mockGroups).items, request)),
});

const pagedGroupStatistics = createResolver({
  method: "get",
  path: "groups:statistics",
  data: mockGroupStatistics,
  error: { message: "Internal server error", code: 500, kind: "Error" },
  respond: (data: ListGroupsStatisticsResponse | undefined, { request }) =>
    HttpResponse.json(pageOf((data ?? mockGroupStatistics).items, request)),
});

const manyGroups = Array.from({ length: 120 }, () => group());

describe("useAllGroups", () => {
  it("returns every group, not only the API's first page", async () => {
    mockServer.use(
      pagedGroups.handler({ items: manyGroups, total: manyGroups.length })
    );
    const { result } = renderHookWithProviders(() => useAllGroups());
    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });
    expect(result.current.data?.items).toEqual(manyGroups);
  });

  it("does not return a partial list when a later page fails", async () => {
    mockServer.use(
      pagedGroups.error(undefined, {
        when: ({ request }) =>
          new URL(request.url).searchParams.get("page") === "2",
      }),
      pagedGroups.handler({ items: manyGroups, total: manyGroups.length })
    );
    const { result } = renderHookWithProviders(() => useAllGroups());
    await waitFor(() => {
      expect(result.current.isError).toBe(true);
    });
    expect(result.current.data).toBeUndefined();
  });
});

describe("useGroups statistics", () => {
  it("fetches the statistics of every group on a page larger than 20", async () => {
    const groups = manyGroups.slice(0, 50);
    const statistics = groups.map(({ id }) => groupStatistics({ id }));
    mockServer.use(
      groupsResolvers.listGroups.handler({ items: groups, total: 120 }),
      pagedGroupStatistics.handler({ items: statistics, total: 50 })
    );
    const { result } = renderHookWithProviders(() =>
      useGroups({ query: { page: 1, size: 50 } })
    );
    await waitFor(() => {
      expect(result.current.data?.items.every((item) => item.statistics)).toBe(
        true
      );
    });
    expect(result.current.data?.items.map((item) => item.statistics)).toEqual(
      statistics
    );
  });
});
