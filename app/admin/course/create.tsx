import { Create, required, SimpleForm, TextInput } from "react-admin"

export const CourseCreate = () => {
   return (
     <Create>
        <SimpleForm>
            <TextInput source="title" validate={[required()]} label="Título" />
            <TextInput
              source="imageSrc"
              validate={[required()]}
              label="Imagem"
              helperText="Caminho da imagem na pasta public. Ex.: /imageSrc/letras.png"
            />
        </SimpleForm>
    </Create>
   )
}