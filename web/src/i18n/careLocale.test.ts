import { describe, expect, it } from "vitest";
import { dueLine, taskWithPlant } from "../care/copy";
import { formatCivil } from "../lib/dates";
import { translate } from "./locale";

describe("Portuguese care copy", () => {
  it("uses singular and plural overdue messages", () => {
    expect(dueLine("2026-10-13", "2026-10-14", "pt-BR")).toBe("Atrasado há 1 dia");
    expect(dueLine("2026-10-12", "2026-10-14", "pt-BR")).toBe("Atrasado há 2 dias");
    expect(dueLine("2026-10-17", "2026-10-14", "pt-BR")).toBe("Em 3 dias");
  });

  it("preserves custom labels and interpolates once", () => {
    expect(taskWithPlant({ kind: "custom", label: "Podar", moisture_check: false }, "Fern", "pt-BR")).toBe("Podar: Fern");
    expect(translate("pt-BR", "today.next", { task: "{when}", when: "hoje" })).toBe("Próxima tarefa: {when} hoje.");
  });

  it("formats civil dates without shifting the day", () => {
    expect(formatCivil("2026-10-14", { day: "2-digit", month: "2-digit", year: "numeric" }, "pt-BR")).toBe("14/10/2026");
  });
});
