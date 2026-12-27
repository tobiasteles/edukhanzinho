import {
  BooleanInput,
  Create,
  ReferenceInput,
  required,
  SelectInput,
  SimpleForm,
  TextInput,
} from "react-admin";

export const ChallengeOptionCreate = () => {
  return (
    <Create>
      <SimpleForm>
        <TextInput
          source="text"
          validate={[required()]}
          label="Texto"
          helperText="Múltipla escolha/Assistida: a resposta. Montar a palavra: a sílaba. Forca do balão: uma letra."
        />
        <BooleanInput
          source="correct"
          label="Opção correta"
          helperText="Montar a palavra e Forca: as corretas formam a palavra, na ordem em que forem cadastradas."
        />
        <ReferenceInput
          source="challengeId"
          reference="challenges"
          label="Questão"
        >
          <SelectInput optionText="question" validate={[required()]} />
        </ReferenceInput>
        <TextInput source="imageSrc" label="Imagem" helperText="Opcional. Ex.: /imageSrc/bola.png" />
        <TextInput source="audioSrc" label="Áudio" helperText="Opcional. Ex.: /audioSrc/bola.mp3" />
      </SimpleForm>
    </Create>
  );
};
