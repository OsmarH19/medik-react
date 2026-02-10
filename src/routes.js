import React from "react";

import { Icon } from "@chakra-ui/react";
import {
  MdSupportAgent,
  MdDescription,
  MdLocalHospital,
  MdFactCheck,
  MdPaid,
  MdReceiptLong,
  MdReplay,
  MdSettings,
  MdBarChart,
  MdLock,
} from "react-icons/md";

import SectionPlaceholder from "views/admin/SectionPlaceholder";
import Users from "views/admin/users";
import SignInCentered from "views/auth/signIn";

const adminRoutes = [
  {
    name: "ATENCION AL CLIENTE",
    layout: "/admin",
    path: "/atencion-al-cliente",
    icon: <Icon as={MdSupportAgent} width="20px" height="20px" color="inherit" />,
    component: <SectionPlaceholder title="ATENCION AL CLIENTE" />,
  },
  {
    name: "POLIZAS",
    layout: "/admin",
    path: "/polizas",
    icon: <Icon as={MdDescription} width="20px" height="20px" color="inherit" />,
    component: <SectionPlaceholder title="POLIZAS" />,
  },
  {
    name: "MEDICOS",
    layout: "/admin",
    path: "/medicos",
    icon: <Icon as={MdLocalHospital} width="20px" height="20px" color="inherit" />,
    component: <SectionPlaceholder title="MEDICOS" />,
  },
  {
    name: "AUDITORIAS MEDICA",
    layout: "/admin",
    path: "/auditorias-medica",
    icon: <Icon as={MdFactCheck} width="20px" height="20px" color="inherit" />,
    component: <SectionPlaceholder title="AUDITORIAS MEDICA" />,
  },
  {
    name: "INDEMNIZACION",
    layout: "/admin",
    path: "/indemnizacion",
    icon: <Icon as={MdPaid} width="20px" height="20px" color="inherit" />,
    component: <SectionPlaceholder title="INDEMNIZACION" />,
  },
  {
    name: "FACTURACION",
    layout: "/admin",
    path: "/facturacion",
    icon: <Icon as={MdReceiptLong} width="20px" height="20px" color="inherit" />,
    component: <SectionPlaceholder title="FACTURACION" />,
  },
  {
    name: "REEMBOLSO",
    layout: "/admin",
    path: "/reembolso",
    icon: <Icon as={MdReplay} width="20px" height="20px" color="inherit" />,
    component: <SectionPlaceholder title="REEMBOLSO" />,
  },
  {
    name: "CONFIGURACION",
    layout: "/admin",
    path: "/configuracion",
    icon: <Icon as={MdSettings} width="20px" height="20px" color="inherit" />,
    title: "USUARIOS",
    component: <Users />,
  },
  {
    name: "REPORTES",
    layout: "/admin",
    path: "/reportes",
    icon: <Icon as={MdBarChart} width="20px" height="20px" color="inherit" />,
    component: <SectionPlaceholder title="REPORTES" />,
  },
];

const rtlRoutes = adminRoutes.map((route) => ({
  ...route,
  layout: "/rtl",
}));

const routes = [
  ...adminRoutes,
  ...rtlRoutes,
  {
    name: "Sign In",
    layout: "/auth",
    path: "/sign-in",
    icon: <Icon as={MdLock} width="20px" height="20px" color="inherit" />,
    component: <SignInCentered />,
  },
];

export default routes;
