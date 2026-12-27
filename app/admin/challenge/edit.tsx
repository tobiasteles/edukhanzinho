import {
  Edit,
  NumberInput,
  ReferenceInput,
  required,
  SelectInput,
  SimpleForm,
  TextInput,
} from "react-admin";
import { TIPOS_DE_QUESTAO } from "../tipos";

export const ChallengeEdit = () => {
  return (
    <Edit>
      <SimpleForm>
        <TextInput
          source="question"
          validate={[required()]}
          label="Pergunta"
          helperText="O texto que a criança vê e ouve."
        />
        <SelectInput
        source="type"
        label="Tipo da questão"
        choices={TIPOS_DE_QUESTAO}
        validate={[required()]}
        />
        <ReferenceInput source="lessonId" reference="lessons" label="Lição">
          <SelectInput validate={[required()]} />
        </ReferenceInput>
        <NumberInput source="order" validate={[required()]} label="Ordem" helperText="1 aparece primeiro dentro da lição." />
      </SimpleForm>
    </Edit>
  );
};
