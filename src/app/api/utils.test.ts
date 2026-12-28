import { fetchAllPages } from "./utils";

const pagesOf = (total: number) => {
  const items = Array.from({ length: total }, (_, id) => ({ id }));
  const fetchPage = vi.fn(async (page: number, size: number) => ({
    items: items.slice((page - 1) * size, page * size),
    total,
  }));
  return { items, fetchPage };
};

describe("fetchAllPages", () => {
  it("joins the items of every page", async () => {
    const { items, fetchPage } = pagesOf(25);

    const result = await fetchAllPages(fetchPage, 10);

    expect(result).toEqual({ items, total: 25 });
    expect(fetchPage.mock.calls).toEqual([
      [1, 10],
      [2, 10],
      [3, 10],
    ]);
  });

  it("makes one request when everything fits on the first page", async () => {
    const { items, fetchPage } = pagesOf(10);

    const result = await fetchAllPages(fetchPage, 10);

    expect(result.items).toEqual(items);
    expect(fetchPage).toHaveBeenCalledTimes(1);
  });

  it("returns an empty list when there are no items", async () => {
    const { fetchPage } = pagesOf(0);

    const result = await fetchAllPages(fetchPage, 10);

    expect(result).toEqual({ items: [], total: 0 });
    expect(fetchPage).toHaveBeenCalledTimes(1);
  });

  it("keeps the other fields of the first page", async () => {
    const headers = new Headers({ ETag: "abc" });

    const result = await fetchAllPages(
      async () => ({ items: [1], total: 1, headers }),
      10
    );

    expect(result.headers).toBe(headers);
  });

  it("fails instead of returning a partial list when a page fails", async () => {
    const { fetchPage } = pagesOf(25);
    const failOnSecondPage = async (page: number, size: number) => {
      if (page === 2) {
        throw new Error("page 2 failed");
      }
      return fetchPage(page, size);
    };

    await expect(fetchAllPages(failOnSecondPage, 10)).rejects.toThrow(
      "page 2 failed"
    );
  });
});
