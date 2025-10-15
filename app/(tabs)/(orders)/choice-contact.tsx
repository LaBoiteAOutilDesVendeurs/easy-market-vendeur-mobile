// import * as Contacts from "expo-contacts";
// import { router } from "expo-router";
// import * as React from "react";
// import { HeaderButtons } from "../(products)/detail-product";
// import StackScreen from "../../../components/StackScreen";
// import { FdbView } from "../../../components/Utils";
// import { AvatarView } from "../../../shared/Avatars";
// import Avoiding from "../../../shared/Avoiding";
// import { FdbFlatList } from "../../../shared/FdbFLatlist";
// import { InputForm, TouchableComponent } from "../../../shared/Input";
// import MyIcon from "../../../shared/MyIcon";
// import { BoldText, NormalText } from "../../../shared/Texts";
// import { useTc } from "../../../theme/theme";
// import { getContactsPermissions } from "../../../utils/permisions";
// const PER_PAGE = 15;
// const ChoiceContact = () => {
//   const colors = useTc();
//   const [search, setSearch] = React.useState("");
//   const [contacts, setContacts] = React.useState<Contacts.Contact[]>([]);
//   const [filtred, setFiltred] = React.useState<Contacts.Contact[]>([]);
//   const [index, setIndex] = React.useState(PER_PAGE);
//   React.useEffect(() => {
//     (async () => {
//       const granted = await getContactsPermissions();
//       if (granted) {
//         const { data } = await Contacts.getContactsAsync({
//           fields: [
//             Contacts.Fields.Emails,
//             Contacts.Fields.PhoneNumbers,
//             Contacts.Fields.Addresses,
//             Contacts.Fields.FirstName,
//             Contacts.Fields.LastName,
//             Contacts.Fields.Name,
//           ],
//         });
//         setContacts(data);
//       }
//     })();
//   }, []);

//   React.useEffect(() => {
//     const s = search.trim().toLowerCase();
//     if (s.length > 1) {
//       setFiltred(
//         contacts.filter((item) => {
//           const ok1 = item.phoneNumbers?.[0]?.number?.includes(s);
//           const ok2 = item.name?.toLowerCase()?.includes(s);
//           return ok1 || ok2;
//         })
//       );
//     } else {
//       setFiltred(contacts);
//     }
//     setIndex(PER_PAGE);
//   }, [search, contacts]);

//   const count = contacts.length;

//   return (
//     <>
//       <StackScreen />
//       <HeaderButtons
//         cancelButtonText="Retour"
//         confirmButtonText="Sauter"
//         onPressCancel={() => {
//           router.back();
//         }}
//         onPressConfirm={() => {
//           router.navigate({
//             pathname: "/add-infos-client",
//             params: {
//               ignored: 1,
//             },
//           });
//         }}
//         confirmButtonBackground={colors.success}
//         leftTitle="Ajout commande 2/4"
//       />
//       <Avoiding>
//         <FdbFlatList
//           data={filtred.slice(0, index)}
//           contentContainerStyle={{ padding: 15 }}
//           loading={count === 0}
//           onMomentumScrollEnd={() => {
//             if (index <= count) {
//               setIndex((old) => old + PER_PAGE);
//             }
//           }}
//           ListHeaderComponent={
//             <FdbView>
//               <BoldText fz={16} my={10}>
//                 2. CHOISIR UN CLIENT
//               </BoldText>
//               <FdbView mb={5}>
//                 <InputForm
//                   rightIcon={{
//                     name: "search1",
//                     type: "antdesign",
//                     color: "rgba(0, 0, 0, 0.22)",
//                   }}
//                   placeholder="Rechercher ici"
//                   value={search}
//                   input
//                   onChange={(val) => setSearch(val as string)}
//                 />
//               </FdbView>
//             </FdbView>
//           }
//           renderItem={({ item }: { item: Contacts.Contact }) => (
//             <Client
//               onPress={() => {
//                 const params = {
//                   name: "",
//                   phone: "",
//                   email: "",
//                   addresse: "",
//                   ignored: 0,
//                 };
//                 if (item.name) {
//                   params.name = item.name;
//                 }
//                 if (item.phoneNumbers?.[0]?.number) {
//                   params.phone = item.phoneNumbers?.[0]?.number;
//                 }
//                 if (item.emails?.[0]?.email) {
//                   params.email = item.emails?.[0]?.email;
//                 }
//                 if (item.addresses?.[0]?.street) {
//                   params.addresse = item.addresses?.[0]?.street;
//                 }
//                 router.navigate({
//                   pathname: "/add-infos-client",
//                   params,
//                 });
//               }}
//               item={item}
//             />
//           )}
//           keyExtractor={(item) => item.id}
//         />
//       </Avoiding>
//     </>
//   );
// };

// export default ChoiceContact;

// function Client({
//   item,
//   onPress,
// }: {
//   item: Contacts.Contact;
//   onPress: () => void;
// }) {
//   const colors = useTc();
//   const name = item.name;
//   const phone = item.phoneNumbers?.[0]?.number;
//   return (
//     <TouchableComponent onPress={() => onPress()}>
//       <FdbView
//         row
//         ai="center"
//         mb={5}
//         bg={colors.background}
//         px={10}
//         py={10}
//         style={{ borderRadius: 5 }}
//       >
//         <AvatarView
//           source={{ uri: `https://ui-avatars.com/api/?name=${name}` }}
//           size={50}
//         />
//         <FdbView ml={10} flex row ai="center" jc="space-between">
//           <FdbView flex>
//             <BoldText mb={5} semibold={false} fz={16}>
//               {name}
//             </BoldText>
//             <NormalText>{phone}</NormalText>
//           </FdbView>
//           <MyIcon size={24} name="right" type="antdesign" />
//         </FdbView>
//       </FdbView>
//     </TouchableComponent>
//   );
// }


import * as Contacts from "expo-contacts";
import { router } from "expo-router";
import * as React from "react";
import { HeaderButtons } from "../(products)/detail-product";
import StackScreen from "../../../components/StackScreen";
import { FdbView } from "../../../components/Utils";
import { AvatarView } from "../../../shared/Avatars";
import Avoiding from "../../../shared/Avoiding";
import { FdbFlatList } from "../../../shared/FdbFLatlist";
import { InputForm, TouchableComponent } from "../../../shared/Input";
import MyIcon from "../../../shared/MyIcon";
import { BoldText, NormalText } from "../../../shared/Texts";
import { useTc } from "../../../theme/theme";
import { getContactsPermissions } from "../../../utils/permisions";
const PER_PAGE = 15;
const ChoiceContact = () => {
  const colors = useTc();
  const [search, setSearch] = React.useState("");
  const [contacts, setContacts] = React.useState<Contacts.Contact[]>([]);
  const [filtred, setFiltred] = React.useState<Contacts.Contact[]>([]);
  const [index, setIndex] = React.useState(PER_PAGE);
  const [isLoading, setIsLoading] = React.useState(true);
  React.useEffect(() => {
    (async () => {
      const granted = await getContactsPermissions();
      if (granted) {
        const { data } = await Contacts.getContactsAsync({
          fields: [
            Contacts.Fields.Emails,
            Contacts.Fields.PhoneNumbers,
            Contacts.Fields.Addresses,
            Contacts.Fields.FirstName,
            Contacts.Fields.LastName,
            Contacts.Fields.Name,
          ],
        });
        setContacts(data);
      }
      setIsLoading(false);
    })();
  }, []);

  React.useEffect(() => {
    const s = search.trim().toLowerCase();
    if (s.length > 1) {
      setFiltred(
        contacts.filter((item) => {
          const ok1 = item.phoneNumbers?.[0]?.number?.includes(s);
          const ok2 = item.name?.toLowerCase()?.includes(s);
          return ok1 || ok2;
        })
      );
    } else {
      setFiltred(contacts);
    }
    setIndex(PER_PAGE);
  }, [search, contacts]);

  const count = contacts.length;

  return (
    <>
      <StackScreen />
      <HeaderButtons
        cancelButtonText="Retour"
        confirmButtonText="Sauter"
        onPressCancel={() => {
          router.back();
        }}
        onPressConfirm={() => {
          router.navigate({
            pathname: "/add-infos-client",
            params: {
              ignored: 1,
            },
          });
        }}
        confirmButtonBackground={colors.success}
        leftTitle="Ajout commande 2/4"
      />
      <Avoiding>
        <FdbFlatList
          data={filtred.slice(0, index)}
          contentContainerStyle={{ padding: 15 }}
          loading={isLoading}
          skeletonType="order"
          skeletonCount={0}
          emptyMessage={isLoading ? "" : "Aucun contact trouvé"}
          onMomentumScrollEnd={() => {
            if (index <= count) {
              setIndex((old) => old + PER_PAGE);
            }
          }}
          ListHeaderComponent={
            <FdbView>
              <BoldText fz={16} my={10}>
                2. CHOISIR UN CLIENT
              </BoldText>
              <FdbView mb={5}>
                <InputForm
                  rightIcon={{
                    name: "search1",
                    type: "antdesign",
                    color: "rgba(0, 0, 0, 0.22)",
                  }}
                  placeholder="Rechercher ici"
                  value={search}
                  input
                  onChange={(val) => setSearch(val as string)}
                  inputStyle={{ fontSize: 14, fontFamily: "Montserrat" }}
                />
              </FdbView>
            </FdbView>
          }
          renderItem={({ item }: { item: Contacts.Contact }) => {
            if (!item) return null;
            return (
            <Client
              onPress={() => {
                const params = {
                  name: "",
                  phone: "",
                  email: "",
                  addresse: "",
                  ignored: 0,
                };
                if (item.name) {
                  params.name = item.name;
                }
                if (item.phoneNumbers?.[0]?.number) {
                  params.phone = item.phoneNumbers?.[0]?.number;
                }
                if (item.emails?.[0]?.email) {
                  params.email = item.emails?.[0]?.email;
                }
                if (item.addresses?.[0]?.street) {
                  params.addresse = item.addresses?.[0]?.street;
                }
                router.navigate({
                  pathname: "/add-infos-client",
                  params,
                });
              }}
              item={item}
            />
            );
          }}
          keyExtractor={(item) => item ? item.id : `skeleton-${Math.random()}`}
        />
      </Avoiding>
    </>
  );
};

export default ChoiceContact;

function Client({
  item,
  onPress,
}: {
  item: Contacts.Contact;
  onPress: () => void;
}) {
  const colors = useTc();
  const name = item.name;
  const phone = item.phoneNumbers?.[0]?.number;
  return (
    <TouchableComponent onPress={() => onPress()}>
      <FdbView
        row
        ai="center"
        mb={5}
        bg={colors.background}
        px={10}
        py={10}
        style={{ borderRadius: 5 }}
      >
        <AvatarView
          source={{ uri: `https://ui-avatars.com/api/?name=${name}` }}
          size={50}
        />
        <FdbView ml={10} flex row ai="center" jc="space-between">
          <FdbView flex>
            <BoldText mb={5} semibold={false} fz={16}>
              {name}
            </BoldText>
            <NormalText>{phone}</NormalText>
          </FdbView>
          <MyIcon size={24} name="right" type="antdesign" />
        </FdbView>
      </FdbView>
    </TouchableComponent>
  );
}