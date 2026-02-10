import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Badge,
  Box,
  Button,
  Flex,
  FormControl,
  FormLabel,
  Heading,
  Input,
  Modal,
  ModalBody,
  ModalCloseButton,
  ModalContent,
  ModalFooter,
  ModalHeader,
  ModalOverlay,
  Select,
  SimpleGrid,
  Spinner,
  Table,
  Tbody,
  Td,
  Text,
  Th,
  Thead,
  Tr,
  useColorModeValue,
  useToast,
} from "@chakra-ui/react";
import Card from "components/card/Card";
import { useAuth } from "contexts/AuthContext";
import { createUser, fetchUsers, updateUser } from "services/users";

const defaultPersonal = {
  NombrePersonal: "",
  ApellidoPaterno: "",
  ApellidoMaterno: "",
  SexoID: "1",
  Telefono: "",
  Celular: "",
  Correo: "",
  DNI: "",
  CarnetExtranjeria: null,
  Nacionalidad: "PERUANO",
  EmpresaID: "1",
  Estado: "1",
  CorreoEmpresa: "",
  photo: "",
  tipoUsuario: "I",
  centroMedicoID: null,
  rne: null,
  cmp: null,
};

const createEmptyUser = (currentUserId) => ({
  name: "",
  email: "",
  password: "",
  current_team_id: null,
  profile_photo_path: null,
  created_by: currentUserId ? String(currentUserId) : null,
  updated_by: currentUserId ? String(currentUserId) : null,
  state: "1",
  photo: "",
  last_signIn_at: null,
  users_grupo_id: null,
  users_roles_id: null,
  tokendigital: null,
  tokendigitaldt: null,
  passsecure: "4",
  roles_id: null,
  id_samk: null,
  skip_two_factor: "1",
  personal: { ...defaultPersonal },
});

const buildFormFromUser = (user, currentUserId) => ({
  ...createEmptyUser(currentUserId),
  ...user,
  password: "",
  personal: {
    ...defaultPersonal,
    ...(user?.personal || {}),
  },
});

const buildPayload = (formData, currentUserId, isEditing) => {
  const payload = {
    ...formData,
    personal: { ...(formData.personal || {}) },
  };

  if (!payload.password) {
    delete payload.password;
  }

  if (!payload.personal.Correo) {
    payload.personal.Correo = payload.email;
  }

  if (!payload.personal.CorreoEmpresa) {
    payload.personal.CorreoEmpresa = payload.email;
  }

  if (!payload.photo && payload.personal.photo) {
    payload.photo = payload.personal.photo;
  }

  if (!payload.personal.photo && payload.photo) {
    payload.personal.photo = payload.photo;
  }

  if (payload.state && !payload.personal.Estado) {
    payload.personal.Estado = payload.state;
  }

  if (!payload.state && payload.personal.Estado) {
    payload.state = payload.personal.Estado;
  }

  if (currentUserId) {
    payload.updated_by = String(currentUserId);
    if (!isEditing) {
      payload.created_by = String(currentUserId);
    }
  }

  if (!isEditing) {
    delete payload.id;
  }

  return payload;
};

export default function Users() {
  const { user } = useAuth();
  const toast = useToast();
  const textColor = useColorModeValue("navy.700", "white");
  const secondaryTextColor = useColorModeValue(
    "secondaryGray.600",
    "secondaryGray.400"
  );
  const tableHeaderColor = useColorModeValue("gray.500", "gray.300");
  const currentUserId = user?.id;

  const emptyForm = useMemo(
    () => createEmptyUser(currentUserId),
    [currentUserId]
  );

  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [listError, setListError] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState(emptyForm);
  const [formError, setFormError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const loadUsers = useCallback(async () => {
    setIsLoading(true);
    setListError("");
    try {
      const data = await fetchUsers();
      setUsers(Array.isArray(data) ? data : []);
    } catch (error) {
      const message =
        error?.response?.data?.message ||
        error?.message ||
        "No se pudieron cargar los usuarios.";
      setListError(message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const openCreate = () => {
    setIsEditing(false);
    setFormError("");
    setFormData({ ...emptyForm, personal: { ...emptyForm.personal } });
    setIsModalOpen(true);
  };

  const openEdit = (selectedUser) => {
    setIsEditing(true);
    setFormError("");
    setFormData(buildFormFromUser(selectedUser, currentUserId));
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setFormError("");
    setIsSaving(false);
  };

  const updateField = (field) => (event) => {
    const value = event.target.value;
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const updateEmail = (event) => {
    const value = event.target.value;
    setFormData((prev) => {
      const personal = { ...(prev.personal || {}) };
      if (!personal.Correo) {
        personal.Correo = value;
      }
      if (!personal.CorreoEmpresa) {
        personal.CorreoEmpresa = value;
      }
      return { ...prev, email: value, personal };
    });
  };

  const updateState = (event) => {
    const value = event.target.value;
    setFormData((prev) => ({
      ...prev,
      state: value,
      personal: { ...(prev.personal || {}), Estado: value },
    }));
  };

  const updatePersonalField = (field) => (event) => {
    const value = event.target.value;
    setFormData((prev) => ({
      ...prev,
      personal: { ...(prev.personal || {}), [field]: value },
    }));
  };

  const handleSave = async () => {
    if (isEditing && !formData.id) {
      setFormError("No se encontró el ID del usuario.");
      return;
    }

    setIsSaving(true);
    setFormError("");

    try {
      const payload = buildPayload(formData, currentUserId, isEditing);
      if (isEditing) {
        await updateUser(formData.id, payload);
      } else {
        await createUser(payload);
      }
      toast({
        title: isEditing ? "Usuario actualizado" : "Usuario creado",
        status: "success",
        duration: 3000,
        isClosable: true,
      });
      await loadUsers();
      closeModal();
    } catch (error) {
      const message =
        error?.response?.data?.message ||
        error?.message ||
        "No se pudo guardar el usuario.";
      setFormError(message);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Box pt={{ base: "130px", md: "80px", xl: "80px" }}>
      <Flex
        direction={{ base: "column", md: "row" }}
        align={{ base: "flex-start", md: "center" }}
        justify="space-between"
        mb="20px"
        gap="12px"
      >
        <Box>
          <Heading size="lg" color={textColor} mb="4px">
            Usuarios
          </Heading>
          <Text color={secondaryTextColor}>
            Gestiona la lista de usuarios del sistema.
          </Text>
        </Box>
        <Button variant="brand" onClick={openCreate}>
          Nuevo usuario
        </Button>
      </Flex>

      <Card>
        <Box overflowX="auto">
          {isLoading ? (
            <Flex align="center" justify="center" py="40px">
              <Spinner />
            </Flex>
          ) : listError ? (
            <Text color="red.500" p="24px">
              {listError}
            </Text>
          ) : (
            <Table variant="simple" size="sm">
              <Thead>
                <Tr>
                  <Th color={tableHeaderColor}>Nombre</Th>
                  <Th color={tableHeaderColor}>Email</Th>
                  <Th color={tableHeaderColor}>Personal</Th>
                  <Th color={tableHeaderColor}>DNI</Th>
                  <Th color={tableHeaderColor}>Estado</Th>
                  <Th color={tableHeaderColor}>Acciones</Th>
                </Tr>
              </Thead>
              <Tbody>
                {users.map((userItem) => {
                  const personal = userItem?.personal || {};
                  const fullName = [
                    personal.NombrePersonal,
                    personal.ApellidoPaterno,
                    personal.ApellidoMaterno,
                  ]
                    .filter(Boolean)
                    .join(" ");
                  const estado = userItem?.state || personal?.Estado;
                  const isActive = String(estado) === "1";
                  return (
                    <Tr key={userItem.id}>
                      <Td>{userItem.name || "-"}</Td>
                      <Td>{userItem.email || "-"}</Td>
                      <Td>{fullName || "-"}</Td>
                      <Td>{personal.DNI || "-"}</Td>
                      <Td>
                        <Badge colorScheme={isActive ? "green" : "red"}>
                          {isActive ? "Activo" : "Inactivo"}
                        </Badge>
                      </Td>
                      <Td>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => openEdit(userItem)}
                        >
                          Editar
                        </Button>
                      </Td>
                    </Tr>
                  );
                })}
              </Tbody>
            </Table>
          )}
        </Box>
      </Card>

      <Modal isOpen={isModalOpen} onClose={closeModal} size="4xl">
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>
            {isEditing ? "Editar usuario" : "Crear usuario"}
          </ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            <Text fontWeight="600" mb="8px" color={textColor}>
              Datos de usuario
            </Text>
            <SimpleGrid columns={{ base: 1, md: 2 }} spacing="16px" mb="20px">
              <FormControl isRequired>
                <FormLabel>Nombre</FormLabel>
                <Input
                  value={formData.name}
                  onChange={updateField("name")}
                />
              </FormControl>
              <FormControl isRequired>
                <FormLabel>Email</FormLabel>
                <Input value={formData.email} onChange={updateEmail} />
              </FormControl>
              <FormControl isRequired={!isEditing}>
                <FormLabel>
                  Password {isEditing ? "(opcional)" : ""}
                </FormLabel>
                <Input
                  type="password"
                  placeholder={isEditing ? "Dejar vacío para no cambiar" : ""}
                  value={formData.password || ""}
                  onChange={updateField("password")}
                />
              </FormControl>
              <FormControl>
                <FormLabel>Estado</FormLabel>
                <Select value={formData.state} onChange={updateState}>
                  <option value="1">Activo</option>
                  <option value="0">Inactivo</option>
                </Select>
              </FormControl>
              <FormControl>
                <FormLabel>Foto (ruta)</FormLabel>
                <Input
                  value={formData.photo || ""}
                  onChange={updateField("photo")}
                />
              </FormControl>
              <FormControl>
                <FormLabel>Skip 2FA</FormLabel>
                <Select
                  value={formData.skip_two_factor || "1"}
                  onChange={updateField("skip_two_factor")}
                >
                  <option value="1">Si</option>
                  <option value="0">No</option>
                </Select>
              </FormControl>
            </SimpleGrid>

            <Text fontWeight="600" mb="8px" color={textColor}>
              Datos personales
            </Text>
            <SimpleGrid columns={{ base: 1, md: 2 }} spacing="16px">
              <FormControl>
                <FormLabel>Nombres</FormLabel>
                <Input
                  value={formData.personal?.NombrePersonal || ""}
                  onChange={updatePersonalField("NombrePersonal")}
                />
              </FormControl>
              <FormControl>
                <FormLabel>Apellido paterno</FormLabel>
                <Input
                  value={formData.personal?.ApellidoPaterno || ""}
                  onChange={updatePersonalField("ApellidoPaterno")}
                />
              </FormControl>
              <FormControl>
                <FormLabel>Apellido materno</FormLabel>
                <Input
                  value={formData.personal?.ApellidoMaterno || ""}
                  onChange={updatePersonalField("ApellidoMaterno")}
                />
              </FormControl>
              <FormControl>
                <FormLabel>Sexo</FormLabel>
                <Select
                  value={formData.personal?.SexoID || "1"}
                  onChange={updatePersonalField("SexoID")}
                >
                  <option value="1">Masculino</option>
                  <option value="2">Femenino</option>
                </Select>
              </FormControl>
              <FormControl>
                <FormLabel>Telefono</FormLabel>
                <Input
                  value={formData.personal?.Telefono || ""}
                  onChange={updatePersonalField("Telefono")}
                />
              </FormControl>
              <FormControl>
                <FormLabel>Celular</FormLabel>
                <Input
                  value={formData.personal?.Celular || ""}
                  onChange={updatePersonalField("Celular")}
                />
              </FormControl>
              <FormControl>
                <FormLabel>DNI</FormLabel>
                <Input
                  value={formData.personal?.DNI || ""}
                  onChange={updatePersonalField("DNI")}
                />
              </FormControl>
              <FormControl>
                <FormLabel>Nacionalidad</FormLabel>
                <Input
                  value={formData.personal?.Nacionalidad || ""}
                  onChange={updatePersonalField("Nacionalidad")}
                />
              </FormControl>
              <FormControl>
                <FormLabel>Empresa ID</FormLabel>
                <Input
                  value={formData.personal?.EmpresaID || ""}
                  onChange={updatePersonalField("EmpresaID")}
                />
              </FormControl>
              <FormControl>
                <FormLabel>Correo personal</FormLabel>
                <Input
                  value={formData.personal?.Correo || ""}
                  onChange={updatePersonalField("Correo")}
                />
              </FormControl>
              <FormControl>
                <FormLabel>Correo empresa</FormLabel>
                <Input
                  value={formData.personal?.CorreoEmpresa || ""}
                  onChange={updatePersonalField("CorreoEmpresa")}
                />
              </FormControl>
            </SimpleGrid>

            {formError ? (
              <Text mt="16px" color="red.500">
                {formError}
              </Text>
            ) : null}
          </ModalBody>
          <ModalFooter>
            <Button variant="ghost" mr={3} onClick={closeModal}>
              Cancelar
            </Button>
            <Button
              variant="brand"
              onClick={handleSave}
              isLoading={isSaving}
            >
              {isEditing ? "Guardar cambios" : "Crear usuario"}
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </Box>
  );
}
