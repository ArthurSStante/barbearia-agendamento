import { describe, expect, it } from "vitest";
import { formatPhone, validateCustomer } from "./customer";

describe("validateCustomer", () => {
  it("aceita nome e celular com DDD, devolvendo só os dígitos", () => {
    const { data, errors } = validateCustomer({ name: "  João   Silva ", phone: "(11) 98765-4321" });
    expect(errors).toEqual({});
    expect(data).toEqual({ name: "João Silva", phone: "11987654321" });
  });

  it("remove o +55 digitado", () => {
    expect(validateCustomer({ name: "Ana", phone: "+55 11 98765-4321" }).data?.phone).toBe("11987654321");
  });

  it("exige nome", () => {
    expect(validateCustomer({ name: "   ", phone: "11987654321" }).errors.name).toBe("Informe seu nome.");
  });

  it("recusa telefone sem DDD ou com DDD inválido", () => {
    expect(validateCustomer({ name: "Ana", phone: "98765-4321" }).errors.phone).toBeDefined();
    expect(validateCustomer({ name: "Ana", phone: "(01) 98765-4321" }).errors.phone).toBeDefined();
    expect(validateCustomer({ name: "Ana", phone: "" }).errors.phone).toBe("Informe seu WhatsApp.");
  });

  it("recusa celular de 11 dígitos que não começa com 9", () => {
    expect(validateCustomer({ name: "Ana", phone: "11887654321" }).errors.phone).toBeDefined();
  });
});

describe("formatPhone", () => {
  it("aplica a máscara enquanto digita", () => {
    expect(formatPhone("11")).toBe("(11");
    expect(formatPhone("119876")).toBe("(11) 9876");
    expect(formatPhone("1132654321")).toBe("(11) 3265-4321");
    expect(formatPhone("11987654321")).toBe("(11) 98765-4321");
  });

  it("descarta o +55 em vez de cortar o fim do número", () => {
    expect(formatPhone("+55 21 90000-0002")).toBe("(21) 90000-0002");
    expect(formatPhone("5511987654321")).toBe("(11) 98765-4321");
  });
});
