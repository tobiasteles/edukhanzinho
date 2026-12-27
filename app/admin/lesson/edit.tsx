import {
  Edit,
  NumberInput,
  ReferenceInput,
  required,
  SelectInput,
  SimpleForm,
  TextInput,
} from "react-admin";

export const LessonEdit = () => {
  return (
    <Edit>
      <SimpleForm>
        <TextInput source="title" validate={[required()]} label="Título" />
        <ReferenceInput source="unitId" reference="units" label="Unidade">
          <SelectInput validate={[required()]} />
        </ReferenceInput>
        <NumberInput source="order" validate={[required()]} label="Ordem" helperText="1 aparece primeiro dentro da unidade." />
      </SimpleForm>
    </Edit>
  );
};
