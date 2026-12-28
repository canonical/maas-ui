import { HttpResponse } from "msw";

import {
  useCreateUser,
  useDeleteUser,
  useGetUser,
  useUpdateUser,
  useUserCount,
  useUsers,
  useUsersStatistics,
} from "@/app/api/query/users";
import type {
  ListUsersStatisticsResponse,
  UserCreateRequest,
  UserUpdateRequestAdmin,
} from "@/app/apiclient";
import { user, userStatistics } from "@/testing/factories";
import { authResolvers } from "@/testing/resolvers/auth";
import {
  mockUsers,
  mockUsersStatistics,
  usersResolvers,
} from "@/testing/resolvers/users";
import {
  createResolver,
  renderHookWithProviders,
  setupMockServer,
  waitFor,
} from "@/testing/utils";

const mockServer = setupMockServer(
  usersResolvers.listUsers.handler(),
  usersResolvers.listUsersStatistics.handler(),
  usersResolvers.getUser.handler(),
  usersResolvers.createUser.handler(),
  usersResolvers.updateUser.handler(),
  usersResolvers.deleteUser.handler(),
  authResolvers.getCurrentUser.handler()
);

describe("useUsers", () => {
  it("should return users data", async () => {
    const { result } = renderHookWithProviders(() => useUsers());
    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });
    expect(result.current.data).toMatchObject(mockUsers);
  });
});

describe("useUsersStatistics", () => {
  it("should return users statistics data", async () => {
    const { result } = renderHookWithProviders(() => useUsersStatistics());
    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });
    expect(result.current.data).toMatchObject(mockUsersStatistics);
  });
});

describe("useUserCount", () => {
  it("should return correct count", async () => {
    const { result } = renderHookWithProviders(() => useUserCount());
    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });
    expect(result.current.data).toBe(3);
  });

  it("should return 0 when no users exist", async () => {
    mockServer.use(usersResolvers.listUsers.handler({ items: [], total: 0 }));
    const { result } = renderHookWithProviders(() => useUserCount());
    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });
    expect(result.current.data).toBe(0);
  });
});

describe("useGetUser", () => {
  it("should return the correct user", async () => {
    const expectedUser = mockUsers.items[0];
    const { result } = renderHookWithProviders(() =>
      useGetUser({ path: { user_id: expectedUser.id } })
    );
    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });
    expect(result.current.data).toMatchObject(expectedUser);
  });

  it("should return error if user does not exist", async () => {
    const { result } = renderHookWithProviders(() =>
      useGetUser({ path: { user_id: 99 } })
    );
    await waitFor(() => {
      expect(result.current.isError).toBe(true);
    });
  });
});

describe("useCreateUser", () => {
  it("should create a new user", async () => {
    const newUser: UserCreateRequest = {
      email: "new.user@example.com",
      first_name: "Test",
      last_name: "User",
      groups: [],
      password: "xxxx",
      username: "new-user",
    };
    const { result } = renderHookWithProviders(() => useCreateUser());
    result.current.mutate({ body: newUser });
    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });
  });
});

describe("useUpdateUser", () => {
  it("should update a user", async () => {
    const updatedUser: UserUpdateRequestAdmin = {
      email: "updated.user@example.com",
      first_name: "Test",
      last_name: "User",
      username: "updated-user",
    };
    const { result } = renderHookWithProviders(() => useUpdateUser());
    result.current.mutate({ body: updatedUser, path: { user_id: 1 } });
    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });
  });
});

describe("useDeleteUser", () => {
  it("should delete a user", async () => {
    const { result } = renderHookWithProviders(() => useDeleteUser());
    result.current.mutate({ path: { user_id: 1 } });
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

const pagedUserStatistics = createResolver({
  method: "get",
  path: "users:statistics",
  data: mockUsersStatistics,
  error: { message: "Internal server error", code: 500, kind: "Error" },
  respond: (data: ListUsersStatisticsResponse | undefined, { request }) =>
    HttpResponse.json(pageOf((data ?? mockUsersStatistics).items, request)),
});

describe("useUsers statistics", () => {
  it("fetches the statistics of every user on a page larger than 20", async () => {
    const users = Array.from({ length: 50 }, () => user());
    const statistics = users.map(({ id }) => userStatistics({ id }));
    mockServer.use(
      usersResolvers.listUsers.handler({ items: users, total: 120 }),
      pagedUserStatistics.handler({ items: statistics, total: 50 })
    );
    const { result } = renderHookWithProviders(() =>
      useUsers({ query: { page: 1, size: 50 } })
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
