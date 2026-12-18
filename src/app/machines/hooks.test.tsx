import type { ReactNode } from "react";

import * as reactComponentHooks from "@canonical/react-components/dist/hooks";
import { renderHook } from "@testing-library/react";
import { Provider } from "react-redux";
import configureStore from "redux-mock-store";
import type { MockStoreEnhanced } from "redux-mock-store";

import { useHasInvalidArchitecture, useMachineDetailsForm } from "./hooks";

import { useArchitectures } from "@/app/api/query/architectures";
import type { RootState } from "@/app/store/root/types";
import * as factory from "@/testing/factories";
import { architecturesResolvers } from "@/testing/resolvers/architectures";
import {
  renderHookWithProviders,
  setupMockServer,
  waitFor,
} from "@/testing/utils";

setupMockServer(
  architecturesResolvers.listArchitectures.handler(
    factory.architecturesFactory.build({ items: ["amd64"] })
  )
);

const mockStore = configureStore();

vi.mock("@canonical/react-components/dist/hooks", () => ({
  usePrevious: vi.fn(),
}));

const generateWrapper =
  (store: MockStoreEnhanced<unknown>) =>
  ({ children }: { children: ReactNode }) => (
    <Provider store={store}>{children}</Provider>
  );

describe("machine utils", () => {
  let state: RootState;

  beforeEach(() => {
    state = factory.rootState({
      machine: factory.machineState({
        eventErrors: [
          factory.machineEventError({
            id: "abc123",
            event: "markFixed",
            error: "uh oh",
          }),
          factory.machineEventError({
            id: "def456",
            event: "markFixed",
            error: "bananas",
          }),
          factory.machineEventError({ event: "markFixed" }),
        ],
        items: [
          factory.machine({ system_id: "abc123" }),
          factory.machine({ system_id: "def456" }),
        ],
        statuses: {
          abc123: factory.machineStatus({
            tagging: true,
          }),
          def456: factory.machineStatus({
            tagging: true,
          }),
        },
      }),
    });
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  describe("useMachineDetailsForm", () => {
    it("can return saving state for a machine performing an action", () => {
      state.machine.statuses.abc123.deletingFilesystem = true;
      const store = mockStore(state);
      const { result } = renderHook(
        () =>
          useMachineDetailsForm(
            "abc123",
            "deletingFilesystem",
            "deleteFilesystem",
            vi.fn()
          ),
        {
          wrapper: generateWrapper(store),
        }
      );
      expect(result.current.saving).toBe(true);
    });

    it("can return error state for a machine performing an action", () => {
      state.machine.eventErrors = [
        factory.machineEventError({
          error: "front fell off",
          event: "deleteFilesystem",
          id: "abc123",
        }),
      ];
      const store = mockStore(state);
      const { result } = renderHook(
        () =>
          useMachineDetailsForm(
            "abc123",
            "deletingFilesystem",
            "deleteFilesystem",
            vi.fn()
          ),
        {
          wrapper: generateWrapper(store),
        }
      );
      expect(result.current.errors).toBe("front fell off");
    });

    it("can return saved state for a machine performing an action", () => {
      // Mock previous saving value to be true
      vi.spyOn(reactComponentHooks, "usePrevious").mockImplementation(
        () => true
      );
      state.machine.statuses.abc123.deletingFilesystem = false;
      const store = mockStore(state);
      const { result } = renderHook(
        () =>
          useMachineDetailsForm(
            "abc123",
            "deletingFilesystem",
            "deleteFilesystem",
            vi.fn()
          ),
        {
          wrapper: generateWrapper(store),
        }
      );
      expect(result.current.saved).toBe(true);
    });

    it("runs the onSaved function if successfully saved", () => {
      // Mock previous saving value to be true
      vi.spyOn(reactComponentHooks, "usePrevious").mockImplementation(
        () => true
      );
      state.machine.statuses.abc123.deletingFilesystem = false;
      const onSaved = vi.fn();
      const store = mockStore(state);
      renderHook(
        () =>
          useMachineDetailsForm(
            "abc123",
            "deletingFilesystem",
            "deleteFilesystem",
            onSaved
          ),
        {
          wrapper: generateWrapper(store),
        }
      );
      expect(onSaved).toHaveBeenCalled();
    });

    it("does not run the onSaved function if errors are present", () => {
      // Mock previous saving value to be true
      vi.spyOn(reactComponentHooks, "usePrevious").mockImplementation(
        () => true
      );
      state.machine.eventErrors = [
        factory.machineEventError({
          error: "front fell off",
          event: "deleteFilesystem",
          id: "abc123",
        }),
      ];
      state.machine.statuses.abc123.deletingFilesystem = false;
      const onSaved = vi.fn();
      const store = mockStore(state);
      renderHook(
        () =>
          useMachineDetailsForm(
            "abc123",
            "deletingFilesystem",
            "deleteFilesystem",
            onSaved
          ),
        {
          wrapper: generateWrapper(store),
        }
      );
      expect(onSaved).not.toHaveBeenCalled();
    });
  });
});

describe("useHasInvalidArchitecture", () => {
  it("can return a valid result", async () => {
    const machine = factory.machine({ architecture: "amd64" });
    const { result } = renderHookWithProviders(() =>
      useHasInvalidArchitecture(machine)
    );
    await waitFor(() => {
      expect(result.current).toBe(false);
    });
  });

  it("handles a machine that has no architecture", async () => {
    const machine = factory.machine({ architecture: "" });
    const { result } = renderHookWithProviders(() => ({
      architectures: useArchitectures(),
      hasInvalidArchitecture: useHasInvalidArchitecture(machine),
    }));
    await waitFor(() => {
      expect(result.current.architectures.isSuccess).toBe(true);
    });
    expect(result.current.hasInvalidArchitecture).toBe(true);
  });

  it("handles an architecture with no match", async () => {
    const machine = factory.machine({ architecture: "unknown" });
    const { result } = renderHookWithProviders(() => ({
      architectures: useArchitectures(),
      hasInvalidArchitecture: useHasInvalidArchitecture(machine),
    }));
    await waitFor(() => {
      expect(result.current.architectures.isSuccess).toBe(true);
    });
    expect(result.current.hasInvalidArchitecture).toBe(true);
  });

  it("handles no machine", () => {
    const { result } = renderHookWithProviders(() =>
      useHasInvalidArchitecture(null)
    );
    expect(result.current).toBe(false);
  });
});
