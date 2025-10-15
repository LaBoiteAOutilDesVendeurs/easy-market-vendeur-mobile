// import { Image } from "@rneui/themed";
// import { router } from "expo-router";
// import * as React from "react";
// import { Platform, useWindowDimensions } from "react-native";
// import StackScreen from "../../../components/StackScreen";
// import { FdbView } from "../../../components/Utils";
// import { DIMENSIONS } from "../../../constants/constants";
// import { useUser } from "../../../redux/root";
// import { TouchableComponent } from "../../../shared/Input";
// import { BoldText } from "../../../shared/Texts";
// import { isTablet, useHasAccess } from "../../../utils/hooks";
// import { HomeHeader } from "../home";

// // Minimum width for desktop layout
// const MIN_DESKTOP_WIDTH = 768;

// const Modules = () => {
//   const { add_seller } = useHasAccess();
//   const user = useUser();
//   const isWeb = Platform.OS === 'web';
//   const { width } = useWindowDimensions();
//   const isDesktopLayout = isWeb && width >= MIN_DESKTOP_WIDTH;
//   const isSubSeller = !!user?.proprietaire;

//   // Ajuster ITEM_WIDTH en fonction du layout
//   const ITEM_WIDTH = isDesktopLayout
//     ? (width - 500) / 2 // Desktop web layout
//     : (DIMENSIONS.width - 30) * (isTablet() ? 0.35 : 0.5); // Mobile layout

//   const IMG_WIDTH = ITEM_WIDTH * 0.4;

//     return (
//       <FdbView flex bg="#F5F5F5">
//         <StackScreen />
//         <HomeHeader title="Modules" />
//         <FdbView
//           px={10}
//           pt={20}
//           flex
//         >
//           {isSubSeller ? (
//             // Vue pour les sous-vendeurs
//             <FdbView mt={5} row jc={isTablet() ? "space-around" : "space-between"}>
//               <Item
//                 title="Dépenses"
//                 onPress={() => {
//                   router.navigate("/(tabs)/(modules)/depenses");
//                 }}
//                 img={require("../../../assets/icons/depenses.png")}
//                 width={ITEM_WIDTH}
//                 imgWidth={IMG_WIDTH}
//               />
//             </FdbView>
//           ) : (
//             // Vue pour les vendeurs principaux
//             <>
//               <FdbView row jc={isTablet() ? "space-around" : "space-between"}>
//                 <Item
//                   title="Promos"
//                   onPress={() => {
//                     router.navigate("/(tabs)/(modules)/promotions");
//                   }}
//                   img={require("../../../assets/icons/proms.png")}
//                   width={ITEM_WIDTH}
//                   imgWidth={IMG_WIDTH}
//                   customImgWidth={IMG_WIDTH * 0.7}
//                 />

//                 {add_seller && (
//                   <Item
//                     title="Vendeurs"
//                     onPress={() => {
//                       router.navigate("/(tabs)/(modules)/vendeurs");
//                     }}
//                     img={require("../../../assets/icons/vendeur.png")}
//                     width={ITEM_WIDTH}
//                     imgWidth={IMG_WIDTH}
//                   />
//                 )}
//               </FdbView>

//               <FdbView mt={5} row jc={isTablet() ? "space-around" : "space-between"}>
//                 <Item
//                   title="Dépenses"
//                   onPress={() => {
//                     router.navigate("/(tabs)/(modules)/depenses");
//                   }}
//                   img={require("../../../assets/icons/depenses.png")}
//                   width={ITEM_WIDTH}
//                   imgWidth={IMG_WIDTH}
//                 />

//                 <Item
//                   title="Categories"
//                   onPress={() => {
//                     router.navigate("/(tabs)/(modules)/categories");
//                   }}
//                   img={require("../../../assets/icons/categorie-vendeurs.png")}
//                   width={ITEM_WIDTH}
//                   imgWidth={IMG_WIDTH}
//                   customImgWidth={IMG_WIDTH * 0.7}
//                 />
//               </FdbView>
//             </>
//           )}
//         </FdbView>
//       </FdbView>
//     );
//   };

// export default Modules;

// // Mise à jour du composant Item pour prendre width et imgWidth en props
// type ItemProps = {
//   title: string;
//   img: number;
//   onPress: () => void;
//   width: number;
//   imgWidth: number;
// };

// function Item({ img, onPress, title, width, imgWidth }: ItemProps) {
//   const isWeb = Platform.OS === 'web';
//   return (
//     <TouchableComponent onPress={onPress}>
//       <FdbView
//         bg={"#F78F06"}
//         px={15}
//         py={10}
//         mb={5}
//         style={{
//           borderRadius: 15,
//           width: width,
//           // height: width * 0.8,
//           height: isWeb ? width * 0.5 : width * 0.8, // Réduire la hauteur sur web
//           justifyContent: "center",
//           alignItems: "center",
//         }}
//       >
//         {/* <Image
//           source={img}
//           resizeMode="contain"
//           style={{ width: imgWidth, height: imgWidth }}
//         /> */}
//         <Image
//           source={img}
//           resizeMode="contain"
//           style={{
//             width: imgWidth,
//             height: imgWidth,
//             marginBottom: isWeb ? 1 : 15 // Réduire l'espacement sur web
//           }}
//         />
//         <BoldText
//           semibold
//           // fz={imgWidth * 0.17}
//           // mt={15}
//           // style={{ color: "white" }}
//           fz={isWeb ? imgWidth * 0.15 : imgWidth * 0.17}
//           mt={isWeb ? 10 : 15}
//           style={{ color: "white" }}
//         >
//           {title}
//         </BoldText>
//       </FdbView>
//     </TouchableComponent>
//   );
// }

import { Image } from "@rneui/themed";
import { router } from "expo-router";
import * as React from "react";
import { Platform, useWindowDimensions } from "react-native";
import StackScreen from "../../../components/StackScreen";
import { FdbView } from "../../../components/Utils";
import { DIMENSIONS } from "../../../constants/constants";
import { useUser } from "../../../redux/root";
import { TouchableComponent } from "../../../shared/Input";
import { BoldText } from "../../../shared/Texts";
import { isTablet, useHasAccess } from "../../../utils/hooks";
import { HomeHeader } from "../home";

// Minimum width for desktop layout
const MIN_DESKTOP_WIDTH = 768;

const Modules = () => {
  const { add_seller } = useHasAccess();
  const user = useUser();
  const isWeb = Platform.OS === "web";
  const { width } = useWindowDimensions();
  const isDesktopLayout = isWeb && width >= MIN_DESKTOP_WIDTH;
  const isSubSeller = !!user?.proprietaire;

  // Ajuster ITEM_WIDTH en fonction du layout
  const ITEM_WIDTH = isDesktopLayout
    ? (width - 100) / 4 // Desktop web layout - 4 modules sur une ligne
    : (DIMENSIONS.width - 30) * (isTablet() ? 0.35 : 0.5); // Mobile layout

  const IMG_WIDTH = ITEM_WIDTH * 0.4;

  return (
    <FdbView flex bg="#F5F5F5">
      <StackScreen />
      <HomeHeader title="Modules" />
      <FdbView px={10} pt={20} flex>
        {isSubSeller ? (
          // Vue pour les sous-vendeurs
          <FdbView
            mt={5}
            row
            jc={isTablet() ? "space-around" : "space-between"}
          >
            <Item
              title="Dépenses"
              onPress={() => {
                router.navigate("/(tabs)/(modules)/depenses");
              }}
              img={require("../../../assets/icons/depenses.png")}
              width={ITEM_WIDTH}
              imgWidth={IMG_WIDTH}
              customImgWidth={IMG_WIDTH * 0.7} // Réduire l'image de 30%
            />
          </FdbView>
        ) : (
          // Vue pour les vendeurs principaux
          <>
            {isWeb ? (
              // Version web : tous les modules sur une seule ligne
              <FdbView row jc="space-between" px={10}>
                <Item
                  title="Promos"
                  onPress={() => {
                    router.navigate("/(tabs)/(modules)/promotions");
                  }}
                  img={require("../../../assets/icons/proms.png")}
                  width={ITEM_WIDTH}
                  imgWidth={IMG_WIDTH}
                  customImgWidth={IMG_WIDTH * 0.7}
                />

                {add_seller && (
                  <Item
                    title="Vendeurs"
                    onPress={() => {
                      router.navigate("/(tabs)/(modules)/vendeurs");
                    }}
                    img={require("../../../assets/icons/vendeur.png")}
                    width={ITEM_WIDTH}
                    imgWidth={IMG_WIDTH}
                    customImgWidth={IMG_WIDTH * 0.7} // Réduire l'image de 30%
                  />
                )}

                <Item
                  title="Dépenses"
                  onPress={() => {
                    router.navigate("/(tabs)/(modules)/depenses");
                  }}
                  img={require("../../../assets/icons/depenses.png")}
                  width={ITEM_WIDTH}
                  imgWidth={IMG_WIDTH}
                  customImgWidth={IMG_WIDTH * 0.7} // Réduire l'image de 30%
                />

                <Item
                  title="Categories"
                  onPress={() => {
                    router.navigate("/(tabs)/(modules)/categories");
                  }}
                  img={require("../../../assets/icons/categorie-vendeurs.png")}
                  width={ITEM_WIDTH}
                  imgWidth={IMG_WIDTH}
                  customImgWidth={IMG_WIDTH * 0.7}
                />
              </FdbView>
            ) : (
              // Version mobile : modules en 2 lignes
              <>
                <FdbView row jc={isTablet() ? "space-around" : "space-between"}>
                  <Item
                    title="Promos"
                    onPress={() => {
                      router.navigate("/(tabs)/(modules)/promotions");
                    }}
                    img={require("../../../assets/icons/proms.png")}
                    width={ITEM_WIDTH}
                    imgWidth={IMG_WIDTH}
                  />

                  {add_seller && (
                    <Item
                      title="Vendeurs"
                      onPress={() => {
                        router.navigate("/(tabs)/(modules)/vendeurs");
                      }}
                      img={require("../../../assets/icons/vendeur.png")}
                      width={ITEM_WIDTH}
                      imgWidth={IMG_WIDTH}
                      customImgWidth={IMG_WIDTH} // Réduire l'image de 30%
                    />
                  )}
                </FdbView>

                <FdbView
                  mt={5}
                  row
                  jc={isTablet() ? "space-around" : "space-between"}
                >
                  <Item
                    title="Dépenses"
                    onPress={() => {
                      router.navigate("/(tabs)/(modules)/depenses");
                    }}
                    img={require("../../../assets/icons/depenses.png")}
                    width={ITEM_WIDTH}
                    imgWidth={IMG_WIDTH}
                    customImgWidth={IMG_WIDTH} // Réduire l'image de 30%
                  />

                  <Item
                    title="Categories"
                    onPress={() => {
                      router.navigate("/(tabs)/(modules)/categories");
                    }}
                    img={require("../../../assets/icons/categorie-vendeurs.png")}
                    width={ITEM_WIDTH}
                    imgWidth={IMG_WIDTH}
                  />
                </FdbView>
              </>
            )}
          </>
        )}
      </FdbView>
    </FdbView>
  );
};

export default Modules;

// Mise à jour du composant Item pour prendre width et imgWidth en props
type ItemProps = {
  title: string;
  img: number;
  onPress: () => void;
  width: number;
  imgWidth: number;
  customImgWidth?: number; // Taille d'image personnalisée optionnelle
};

function Item({
  img,
  onPress,
  title,
  width,
  imgWidth,
  customImgWidth,
}: ItemProps) {
  const isWeb = Platform.OS === "web";
  const actualImgWidth = customImgWidth || imgWidth; // Utiliser la taille personnalisée si fournie

  return (
    <TouchableComponent onPress={onPress}>
      <FdbView
        bg={"#F78F06"}
        px={15}
        py={10}
        mb={5}
        style={{
          borderRadius: 15,
          width: width,
          // height: width * 0.8,
          height: isWeb ? width * 0.5 : width * 0.8, // Réduire la hauteur sur web
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        {/* <Image
          source={img}
          resizeMode="contain"
          style={{ width: imgWidth, height: imgWidth }}
        /> */}
        <Image
          source={img}
          resizeMode="contain"
          style={{
            width: actualImgWidth,
            height: actualImgWidth,
            marginBottom: isWeb ? 1 : 15, // Réduire l'espacement sur web
          }}
        />
        <BoldText
          semibold
          fz={isWeb ? imgWidth * 0.15 : imgWidth * 0.17}
          mt={isWeb ? 10 : 15}
          style={{ color: "white" }}
        >
          {title}
        </BoldText>
      </FdbView>
    </TouchableComponent>
  );
}
