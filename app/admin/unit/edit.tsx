import {
  Edit,
  NumberInput,
  ReferenceInput,
  required,
  SelectInput,
  SimpleForm,
  TextInput,
} from "react-admin";

export const UnitEdit = () => {
  return (
    <Edit>
      <SimpleForm>
        <NumberInput source="id" disabled label="Id" />
        <TextInput source="title" validate={[required()]} label="Título" />
        <TextInput
          source="description"
          validate={[required()]}
          label="Descrição"
        />
        <ReferenceInput source="courseId" reference="courses" label="Curso">
          <SelectInput validate={[required()]} />
        </ReferenceInput>
        <NumberInput source="order" validate={[required()]} label="Ordem" helperText="1 aparece primeiro na trilha." />
      </SimpleForm>
    </Edit>
  );
};
