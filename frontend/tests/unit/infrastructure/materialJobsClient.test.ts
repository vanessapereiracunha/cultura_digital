import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  enqueueMaterialJob,
  getMaterialJobStatus,
  waitForMaterialJobResult,
} from "@/infrastructure/http/materialJobsClient";
import { backendRequest } from "@/infrastructure/http/backendApiClient";

vi.mock("@/infrastructure/http/backendApiClient", () => ({
  backendRequest: vi.fn(),
}));

describe("materialJobsClient", () => {
  beforeEach(() => {
    vi.mocked(backendRequest).mockReset();
  });

  it("enfileira job e retorna jobId", async () => {
    vi.mocked(backendRequest).mockResolvedValue({
      id: "job-123",
      status: "queued",
      materialType: "lesson_plan",
      payload: {},
      attempts: 0,
    } as any);

    const jobId = await enqueueMaterialJob("lesson_plan", { unitId: "u1" });

    expect(jobId).toBe("job-123");
    expect(backendRequest).toHaveBeenCalledWith("/jobs/materials", {
      method: "POST",
      body: JSON.stringify({ materialType: "lesson_plan", payload: { unitId: "u1" } }),
    });
  });

  it("obtém status de job", async () => {
    vi.mocked(backendRequest).mockResolvedValue({
      id: "job-abc",
      status: "processing",
      materialType: "activity",
      payload: {},
      attempts: 1,
    } as any);

    const job = await getMaterialJobStatus("job-abc");

    expect(job.id).toBe("job-abc");
    expect(job.status).toBe("processing");
    expect(backendRequest).toHaveBeenCalledWith("/jobs/job-abc", { method: "GET" });
  });

  it("aguarda polling até succeeded", async () => {
    vi.mocked(backendRequest)
      .mockResolvedValueOnce({
        id: "job-ok",
        status: "queued",
        materialType: "slides",
        payload: {},
        attempts: 0,
      } as any)
      .mockResolvedValueOnce({
        id: "job-ok",
        status: "processing",
        materialType: "slides",
        payload: {},
        attempts: 1,
      } as any)
      .mockResolvedValueOnce({
        id: "job-ok",
        status: "succeeded",
        materialType: "slides",
        payload: {},
        attempts: 1,
        result: { id: "mat-1", title: "Slides" },
      } as any);

    const onStatusChange = vi.fn();
    const result = await waitForMaterialJobResult("job-ok", {
      pollIntervalMs: 1,
      timeoutMs: 500,
      onStatusChange,
    });

    expect(result).toEqual({ id: "mat-1", title: "Slides" });
    expect(onStatusChange).toHaveBeenCalledWith("queued");
    expect(onStatusChange).toHaveBeenCalledWith("processing");
    expect(onStatusChange).toHaveBeenCalledWith("succeeded");
  });

  it("lança erro quando job falha", async () => {
    vi.mocked(backendRequest).mockResolvedValue({
      id: "job-fail",
      status: "failed",
      materialType: "activity",
      payload: {},
      attempts: 1,
      error: { message: "Falha no worker" },
    } as any);

    await expect(
      waitForMaterialJobResult("job-fail", { pollIntervalMs: 1, timeoutMs: 300 }),
    ).rejects.toThrow("Falha no worker");
  });
});
