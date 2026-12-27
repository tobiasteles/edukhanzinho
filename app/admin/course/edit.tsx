"use client";

import {  Edit, required, SimpleForm, TextInput } from "react-admin"

export const CourseEdit = () => {
   return (
     <Edit>
        <SimpleForm>
            <TextInput source="id" disabled label="Id" />
            <TextInput source="title" validate={[required()]} label="Título" />
            <TextInput
              source="imageSrc"
              validate={[required()]}
              label="Imagem"
              helperText="Caminho da imagem na pasta public. Ex.: /imageSrc/letras.png"
            />
        </SimpleForm>
    </Edit>
   )
}