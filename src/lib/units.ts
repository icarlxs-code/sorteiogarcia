import valqueireLogo from "@/assets/units/vila-valqueire.webp";
import itarareLogo from "@/assets/units/itarare.webp";
import ramosLogo from "@/assets/units/ramos.webp";
import marechalLogo from "@/assets/units/marechal.webp";
import novaAmericaLogo from "@/assets/units/nova-america.webp";
import norteShoppingLogo from "@/assets/units/norteshopping.webp";

export type Unit = {
  name: string;
  /** Cor oficial da unidade (fundo da logomarca no Instagram). */
  color: string;
  logo: string;
  instagram: string;
};

export const UNITS: readonly Unit[] = [
  {
    name: "Vila Valqueire",
    color: "#F4C430",
    logo: valqueireLogo,
    instagram: "garciahortifrutivalqueire",
  },
  { name: "Itararé", color: "#1F8A3B", logo: itarareLogo, instagram: "garciahortifrutiitarare" },
  { name: "Ramos", color: "#2A16C4", logo: ramosLogo, instagram: "garciahortifrutiramos" },
  { name: "Marechal", color: "#6A6A6A", logo: marechalLogo, instagram: "garciahortifrutimarechal" },
  {
    name: "Nova América",
    color: "#34302F",
    logo: novaAmericaLogo,
    instagram: "garciahortifrutinovamerica",
  },
  {
    name: "NorteShopping",
    color: "#FF7A1F",
    logo: norteShoppingLogo,
    instagram: "garciahortifrutinorteshop",
  },
];

export const UNIT_NAMES = UNITS.map((u) => u.name);

export function unitByName(name: string | undefined | null): Unit | undefined {
  return UNITS.find((u) => u.name === name);
}
