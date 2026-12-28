import { HttpResponse } from "msw";

import {
  useAllZones,
  useZones,
  useZoneCount,
  useGetZone,
  useCreateZone,
  useUpdateZone,
  useDeleteZone,
  useZonesStatistics,
} from "@/app/api/query/zones";
import type {
  ListZonesResponse,
  ZoneRequest,
  ZonesWithStatisticsListResponse,
} from "@/app/apiclient";
import { zone, zoneWithStatistics } from "@/testing/factories";
import {
  mockZones,
  zoneResolvers,
  mockZonesWithStatistics,
} from "@/testing/resolvers/zones";
import {
  createResolver,
  renderHookWithProviders,
  setupMockServer,
  waitFor,
} from "@/testing/utils";

// Page the results like the v3 API does: 20 per page unless the request asks
// for another size.
const pageOf = <T>(items: T[], request: Request) => {
  const params = new URL(request.url).searchParams;
  const page = Number(params.get("page") ?? 1);
  const size = Number(params.get("size") ?? 20);
  return items.slice((page - 1) * size, page * size);
};

const pagedZones = createResolver({
  method: "get",
  path: "zones",
  data: mockZones,
  error: { message: "Internal server error", code: 500, kind: "Error" },
  respond: (data: ListZonesResponse | undefined, { request }) => {
    const zones = data ?? mockZones;
    return HttpResponse.json({
      ...zones,
      items: pageOf(zones.items, request),
    });
  },
});

const pagedZoneStatistics = createResolver({
  method: "get",
  path: "zones:statistics",
  data: mockZonesWithStatistics,
  error: { message: "Internal server error", code: 500, kind: "Error" },
  respond: (data: ZonesWithStatisticsListResponse | undefined, { request }) => {
    const ids = new URL(request.url).searchParams.getAll("id").map(Number);
    const matching = (data ?? mockZonesWithStatistics).items.filter(
      (stats) => ids.length === 0 || ids.includes(stats.id)
    );
    return HttpResponse.json({
      items: pageOf(matching, request),
      total: matching.length,
    });
  },
});

const manyZones = Array.from({ length: 120 }, () => zone());

const mockServer = setupMockServer(
  zoneResolvers.listZones.handler(),
  zoneResolvers.listZonesWithStatistics.handler(),
  zoneResolvers.getZone.handler(),
  zoneResolvers.createZone.handler(),
  zoneResolvers.updateZone.handler(),
  zoneResolvers.deleteZone.handler()
);

describe("useZones", () => {
  it("should return zones data", async () => {
    const { result } = renderHookWithProviders(() => useZones());
    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });
    expect(result.current.data).toMatchObject(mockZones);
  });
});

describe("useZones statistics", () => {
  it("fetches the statistics of every zone on a page larger than 20", async () => {
    const zones = manyZones.slice(0, 50);
    const statistics = zones.map(({ id }) => zoneWithStatistics({ id }));
    mockServer.use(
      zoneResolvers.listZones.handler({ items: zones, total: 120 }),
      pagedZoneStatistics.handler({ items: statistics, total: 50 })
    );
    const { result } = renderHookWithProviders(() =>
      useZones({ query: { page: 1, size: 50 } })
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

describe("useAllZones", () => {
  it("returns every zone, not only the API's first page", async () => {
    mockServer.use(
      pagedZones.handler({ items: manyZones, total: manyZones.length })
    );
    const { result } = renderHookWithProviders(() => useAllZones());
    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });
    expect(result.current.data?.items).toEqual(manyZones);
  });

  it("does not return a partial list when a later page fails", async () => {
    mockServer.use(
      pagedZones.error(undefined, {
        when: ({ request }) =>
          new URL(request.url).searchParams.get("page") === "2",
      }),
      pagedZones.handler({ items: manyZones, total: manyZones.length })
    );
    const { result } = renderHookWithProviders(() => useAllZones());
    await waitFor(() => {
      expect(result.current.isError).toBe(true);
    });
    expect(result.current.data).toBeUndefined();
  });
});

describe("useZonesStatistics", () => {
  it("should return zones statistics data", async () => {
    const { result } = renderHookWithProviders(() => useZonesStatistics());
    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });
    expect(result.current.data?.items[0]).toMatchObject(
      mockZonesWithStatistics.items[0]
    );
  });
});

describe("useZoneCount", () => {
  it("should return correct count", async () => {
    const { result } = renderHookWithProviders(() => useZoneCount());
    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });
    expect(result.current.data).toBe(3);
  });

  it("should return 0 when no zones exist", async () => {
    mockServer.use(zoneResolvers.listZones.handler({ items: [], total: 0 }));
    const { result } = renderHookWithProviders(() => useZoneCount());
    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });
    expect(result.current.data).toBe(0);
  });
});

describe("useGetZone", () => {
  it("should return the correct zone", async () => {
    const expectedZone = mockZones.items[0];
    const { result } = renderHookWithProviders(() =>
      useGetZone({ path: { zone_id: expectedZone.id } })
    );
    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });
    expect(result.current.data).toMatchObject(expectedZone);
  });

  it("should return error if zone does not exist", async () => {
    const { result } = renderHookWithProviders(() =>
      useGetZone({ path: { zone_id: 99 } })
    );
    await waitFor(() => {
      expect(result.current.isError).toBe(true);
    });
  });
});

describe("useCreateZone", () => {
  it("should create a new zone", async () => {
    const newZone: ZoneRequest = {
      name: "new-zone",
      description: "This is a new zone.",
    };
    const { result } = renderHookWithProviders(() => useCreateZone());
    result.current.mutate({ body: newZone });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    const { result: listResult } = renderHookWithProviders(() => useZones());
    await waitFor(() => {
      expect(listResult.current.isSuccess).toBe(true);
    });
  });
});

describe("useUpdateZone", () => {
  it("should update an existing zone", async () => {
    const updatedZone = { ...mockZones.items[0], description: "Edited" };
    const { result } = renderHookWithProviders(() => useUpdateZone());
    result.current.mutate({
      body: updatedZone,
      path: { zone_id: updatedZone.id },
    });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    const { result: listResult } = renderHookWithProviders(() => useZones());
    await waitFor(() => {
      expect(listResult.current.isSuccess).toBe(true);
    });
  });
});

describe("useDeleteZone", () => {
  it("should delete a zone", async () => {
    const zoneToDelete = mockZones.items[0];
    const { result } = renderHookWithProviders(() => useDeleteZone());
    result.current.mutate({ path: { zone_id: zoneToDelete.id } });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    const { result: listResult } = renderHookWithProviders(() => useZones());
    await waitFor(() => {
      expect(listResult.current.isSuccess).toBe(true);
    });
  });
});
