import { getAlunoDaSessao } from "@/lib/sessao";
import { auth } from "@clerk/nextjs/server";

const adminIds = [
  "user_2zTiwmeur0umKHBR2Ae8AD8vDmt",
  "user_30ZT38hHqzHxEgQDA5tVYYli7fG",
  "user_30eqtuQWSDZlDBcT9ryWUGXrSh6",
  "user_30YUqbde2BlVZmPVMvQouBIStOR",
  "user_319PHfKsljZJCY5tcIeeG8GSbF9",
  "user_31A34IoqgBKtgVlSvTSXs0D9J2W",
  "user_30pN1wDQtjG3Sgeb3GOFZt1GZs3",
  "user_31A4fIYGrMPhZQMqgxIpXkC6rrI",
  "user_31rmRboXRYvwvZe3pR3fjYQxPfq",
];

export const isAdmin = async () => {
  const { userId } = await auth();
  if (!userId || (await getAlunoDaSessao())) {
    return false;
  }

  return adminIds.indexOf(userId) !== -1;
};
