import {
  Create,
  NumberInput,
  ReferenceInput,
  required,
  SelectInput,
  SimpleForm,
  TextInput,
} from "react-admin";
import { TIPOS_DE_QUESTAO } from "../tipos";

export const ChallengeCreate = () => {
  return (
    <Create>
      <SimpleForm>
        <TextInput
          source="question"
          validate={[required()]}
          label="Pergunta"
          helperText="O texto que a criança vê e ouve. Ex.: Qual figura começa com a letra B?"
        />
        <SelectInput
          label="Tipo da questão"
          source="type"
          choices={TIPOS_DE_QUESTAO}
          validate={[required()]}
          helperText="A tela inicial do cadastro explica o que cada tipo faz."
        />
        <ReferenceInput source="lessonId" reference="lessons" label="Lição">
          <SelectInput validate={[required()]}/>
        </ReferenceInput>
        <NumberInput source="order" validate={[required()]} label="Ordem" helperText="1 aparece primeiro dentro da lição." />
      </SimpleForm>
    </Create>
  );
};
