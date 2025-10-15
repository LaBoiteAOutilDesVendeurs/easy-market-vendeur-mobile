import { FAB, Image } from "@rneui/themed";
import { router } from "expo-router";
import * as React from "react";
import { ActivityIndicator, ScrollView } from "react-native";
import { HeaderButtons } from "../(products)/detail-product";
import StackScreen from "../../../components/StackScreen";
import { FdbView } from "../../../components/Utils";
import { DIMENSIONS } from "../../../constants/constants";
import Avoiding from "../../../shared/Avoiding";
import { CustomModal } from "../../../shared/CustomModal";
import Loader from "../../../shared/Loader";
import {
  ConfirmationModal,
  ErrorModal,
  SuccessModal,
} from "../../../shared/Modals";
import MyIcon from "../../../shared/MyIcon";
import { Slides } from "../../../shared/Slides";
import { BoldText, NormalText } from "../../../shared/Texts";
import { AppColors, useTc } from "../../../theme/theme";
import { Category, SubCategory } from "../../../types";
import { CategoryApi, useCategory } from "../../../utils/api/category.api";
import { getCatImage } from "../../../utils/api/common.api";
import {
  isTablet,
  useFilterSubCategories,
  useSubCategoriesByCategory,
  waitAndExec,
} from "../../../utils/hooks";
import { DefaultFilter } from "../home";

const DetailCategory = ({ item }: { item: Category }) => {
  const [active, setActive] = React.useState(0);

  const [confirm, setConfirm] = React.useState(false);
  const [confirmUnarchive, setConfirmUnarchive] = React.useState(false);
  const [success, setSuccess] = React.useState(false);
  const [error, setError] = React.useState("");
  const [successArchived, setSuccessArchived] = React.useState(false);
  const [successUnarchived, setSuccessUnarchived] = React.useState(false);
  const [deleteCat, { isLoading }] = CategoryApi.useDeleteMutation();
  const [update, { isLoading: isLoading1 }] = CategoryApi.useMajMutation();
  const promo = item.promotion?.id ? item.promotion : null;
  return (
    <>
      <StackScreen />
      <>
        <Loader visible={isLoading || isLoading1} />
        {/* <SuccessModal
          onHide={() => {
            setSuccess(false);
            router.back();
          }}
          visible={success}
          title={`Catégorie supprimée avec succès`}
        /> */}
        <CustomModal
          visible={success}
          onHide={() => {
            setSuccess(false);
            router.back();
          }}
          title="Félicitation🎉"
          type="Félicitation🎉"
          message={`Catégorie supprimée avec succès`}
          autoHide={true}
          autoHideDelay={1000}
        />
        {!!error && (
          <ErrorModal
            onHide={() => {
              setError("");
            }}
            visible={!!error}
            title={error}
          />
        )}
        {/* <SuccessModal
          onHide={() => {
            setSuccessArchived(false);
          }}
          visible={successArchived}
          title={`Catégorie archivée avec succès`}
        /> */}
        {/* <SuccessModal
          onHide={() => {
            setSuccessUnarchived(false);
          }}
          visible={successUnarchived}
          title={`Catégorie déarchivée avec succès`}
        /> */}
        <CustomModal
          visible={successUnarchived}
          onHide={() => {
            setSuccessUnarchived(false);
          }}
          title="Félicitation🎉"
          type="Félicitation🎉"
          message={`Catégorie déarchivée avec succès`}
          autoHide={true}
          autoHideDelay={1000}
        />

        {item.is_archived && (
          <>
            {/* <ConfirmationModal
              visible={confirm}
              onHide={() => setConfirm(false)}
              title="Êtes-vous sûr de vouloir supprimer cette catégorie ?"
              onSubmit={async (ok) => {
                setConfirm(false);
                if (ok) {
                  const res = await deleteCat(item.slug);
                  if ("data" in res) {
                    waitAndExec(() => setSuccess(true));
                  } else {
                    const { data } = res.error as any;
                    let message =
                      "Une erreur est survenue lors de la suppression";
                    if (data?.message) message = data.message;
                    waitAndExec(() => setError(message));
                  }
                }
              }}
            /> */}
            <CustomModal
              visible={confirm}
              onHide={() => setConfirm(false)}
              title="Confirmation"
              type="confirmation"
              message={`Êtes-vous sûr de vouloir supprimer cette catégorie ?`}
              onConfirm={async () => {
                setConfirm(false);
                // Attendre que le modal de confirmation soit fermé avant de lancer la suppression
                setTimeout(async () => {
                  const res = await deleteCat(item.slug);
                  if ("data" in res) {
                    waitAndExec(() => setSuccess(true));
                  } else {
                    const { data } = res.error as any;
                    let message =
                      "Une erreur est survenue lors de la suppression";
                    if (data?.message) message = data.message;
                    waitAndExec(() => setError(message));
                  }
                }, 300); // Délai pour s'assurer que le modal est fermé
              }}
              confirmText="Confirmer"
              cancelText="Annuler"
            />
            {/* <ConfirmationModal
              visible={confirmUnarchive}
              onHide={() => setConfirmUnarchive(false)}
              title="Êtes-vous sûr de vouloir déarchiver cette catégorie ?"
              onSubmit={async (ok) => {
                setConfirmUnarchive(false);
                if (ok) {
                  const res = await update({
                    slug: item.slug,
                    data: { is_archived: false },
                  });
                  if ("data" in res) {
                    waitAndExec(() => setSuccessUnarchived(true));
                  }
                }
              }}
            /> */}
            <CustomModal
              visible={confirmUnarchive}
              onHide={() => setConfirmUnarchive(false)}
              title="Confirmation"
              type="confirmation"
              message={`Êtes-vous sûr de vouloir déarchiver cette catégorie ?`}
              onConfirm={async () => {
                setConfirmUnarchive(false);
                // Attendre que le modal de confirmation soit fermé avant de lancer la mise à jour
                setTimeout(async () => {
                  const res = await update({
                    slug: item.slug,
                    data: { is_archived: false },
                  });
                  if ("data" in res) {
                    waitAndExec(() => setSuccessUnarchived(true));
                  }
                }, 300); // Délai pour s'assurer que le modal est fermé
              }}
              confirmText="Confirmer"
              cancelText="Annuler"
            />
            <HeaderButtons
              cancelButtonText="Déarchiver"
              confirmButtonText="Supprimer"
              onPressCancel={() => {
                setConfirmUnarchive(true);
              }}
              onPressConfirm={() => {
                setConfirm(true);
              }}
              leftTitle="Détail"
            />
          </>
        )}
        {!item.is_archived && (
          <>
            {/* <ConfirmationModal
              visible={confirm}
              onHide={() => setConfirm(false)}
              title="Êtes-vous sûr de vouloir archiver cette catégorie ?"
              onSubmit={async (ok) => {
                setConfirm(false);
                if (ok) {
                  const res = await update({
                    slug: item.slug,
                    data: { is_archived: true },
                  });
                  if ("data" in res) {
                    waitAndExec(() => setSuccessArchived(true));
                  }
                }
              }}
            /> */}
            <CustomModal
              visible={confirm}
              onHide={() => {
                console.log("hide");
                setConfirm(false);
              }}
              title="Confirmation"
              type="confirmation"
              message={`Êtes-vous sûr de vouloir archiver cette catégorie ?`}
              onConfirm={async () => {
                setConfirm(false);
                // Attendre que le modal de confirmation soit fermé avant de lancer la mise à jour
                setTimeout(async () => {
                  const res = await update({
                    slug: item.slug,
                    data: { is_archived: true },
                  });
                  if ("data" in res) {
                    waitAndExec(() => setSuccessArchived(true));
                  }
                }, 300); // Délai pour s'assurer que le modal est fermé
              }}
              confirmText="Confirmer"
              cancelText="Annuler"
            />
            
            <HeaderButtons
              cancelButtonText="Archiver"
              confirmButtonText="Modifier"
              onPressCancel={() => {
                setConfirm(true);
              }}
              onPressConfirm={() => {
                // router.navigate("/(tabs)/(modules)/categories/");
                router.navigate(
                  `/(tabs)/(categories)/update-category?slug=${item.slug}`
                );
              }}
              leftTitle="Détail"
            />
          </>
        )}
      </>
      <FdbView flex bg="#F5F5F5">
        <Avoiding>
          <ScrollView contentContainerStyle={{ paddingBottom: 40 }}>
            {isTablet() && (
              <>
                <FdbView row ai="flex-start">
                  <FdbView style={{ width: DIMENSIONS.width / 2.5 }}>
                    <Slides images={[getCatImage(item)]} />
                  </FdbView>
                  <FdbView flex px={10} py={15}>
                    <BoldText my={15} fz={18} ml={15}>
                      {item.nom}
                    </BoldText>
                    {!!promo && (
                      <NormalText mt={5}>
                        Promotion : {`${promo.titre} | (-${promo.taux}%)`}
                      </NormalText>
                    )}
                    <NormalText>{item.description}</NormalText>
                    <>
                      <FdbView mb={10}>
                        <DefaultFilter
                          items={["Sous catégories", "Produits"]}
                          active={active}
                          setActive={(val) => {
                            if (val === 1) {
                              router.navigate({
                                pathname:
                                  "/(tabs)/(categories)/products-category",
                                params: {
                                  slug: item.slug,
                                },
                              });
                            } else {
                              setActive(val);
                            }
                          }}
                        />
                      </FdbView>
                      {active === 0 && (
                        <SubCategories slug={item.slug} id={item.id} />
                      )}
                    </>
                  </FdbView>
                </FdbView>
              </>
            )}
            {!isTablet() && (
              <>
                <Slides images={[getCatImage(item)]} />
                <FdbView px={10} py={15}>
                  <FdbView row ai="center" jc="space-between">
                    <BoldText my={15} fz={18}>
                      {item.nom}
                    </BoldText>
                  </FdbView>
                  {!!promo && (
                    <NormalText mt={5}>
                      Promotion : {`${promo.titre} | (-${promo.taux}%)`}
                    </NormalText>
                  )}
                  <NormalText>{item.description}</NormalText>
                </FdbView>
              </>
            )}
            {!isTablet() && (
              <>
                <FdbView mb={10}>
                  <DefaultFilter
                    items={["Sous catégories", "Produits"]}
                    active={active}
                    setActive={(val) => {
                      if (val === 1) {
                        router.navigate({
                          pathname: "/(tabs)/(categories)/products-category",
                          params: {
                            slug: item.slug,
                          },
                        });
                      } else {
                        setActive(val);
                      }
                    }}
                  />
                </FdbView>
                {active === 0 && (
                  <SubCategories slug={item.slug} id={item.id} />
                )}
              </>
            )}
          </ScrollView>
          <FAB
            icon={{ name: "add", color: "white" }}
            onPress={() =>
              router.push({
                pathname: "/(tabs)/(categories)/add-sub-category",
                params: { category: item.id },
              })
            }
            containerStyle={{ position: "absolute", bottom: 10, right: 10 }}
            color={AppColors.primary}
          />
        </Avoiding>
      </FdbView>
    </>
  );
};

export default () => {
  const colors = useTc();
  const { isLoading, item } = useCategory();
  if (item) {
    return <DetailCategory item={item} />;
  }
  return (
    <>
      <StackScreen />
      <FdbView flex ai="center" jc="center">
        <ActivityIndicator color={colors.primary} />
      </FdbView>
    </>
  );
};

function SubCategories({ slug, id }: { slug: string; id: number }) {
  const [search, setSearch] = React.useState("");
  const colors = useTc();
  const { data, loading } = useSubCategoriesByCategory(slug);
  const filtred = useFilterSubCategories(data, search);
  return (
    <FdbView>
      {loading && (
        <FdbView ai="center" my={20}>
          <ActivityIndicator color={colors.primary} />
        </FdbView>
      )}
      {!loading && (
        <>
          {data.length === 0 && (
            <NormalText ta="center" my={20}>
              Pas de sous catégorie pour le moment
            </NormalText>
          )}
          <ListCats data={filtred} />
        </>
      )}
    </FdbView>
  );
}

function ListCats({ data }: { data: SubCategory[] }) {
  if (isTablet()) {
    // ANCIEN CODE - Alignement tablette
    // return (
    //   <FdbView row ai="center" jc="space-between" style={{ flexWrap: "wrap" }}>
    //     {data.map((item) => (
    //       <FdbView
    //         style={{ width: (DIMENSIONS.width - 50) / 2 }}
    //         key={item.id}
    //         mx={10}
    //       >
    //         <SubCategoryItem item={item} />
    //       </FdbView>
    //     ))}
    //   </FdbView>
    // );

    // NOUVEAU CODE - Alignement deux par ligne pour tablette
    return (
      <FdbView
        row
        style={{
          flexWrap: "wrap",
          justifyContent: "space-between",
          paddingHorizontal: 10,
        }}
      >
        {data.map((item) => (
          <FdbView
            key={item.id}
            style={{
              width: "49%",
              marginBottom: 10,
            }}
          >
            <SubCategoryItem item={item} />
          </FdbView>
        ))}
      </FdbView>
    );
  }

  return (
    <>
      {data.map((item) => (
        <FdbView key={item.id} mx={10}>
          <SubCategoryItem item={item} />
        </FdbView>
      ))}
    </>
  );
}
const ITEM_WIDTH = 100;
export function SubCategoryItem({ item }: { item: SubCategory }) {
  const promo = item.promotion?.id ? item.promotion : null;
  const colors = useTc();
  const [deleteCat, { isLoading }] = CategoryApi.useDeleteSubCategoryMutation();
  const [confirm, setConfirm] = React.useState(false);
  const [success, setSuccess] = React.useState(false);
  return (
    <>
      <Loader visible={isLoading} />
      <SuccessModal
        onHide={() => {
          setSuccess(false);
        }}
        visible={success}
        title={`Catégorie supprimée avec succès`}
      />
      <CustomModal
        visible={confirm}
        onHide={() => setConfirm(false)}
        type="confirmation"
        title="Confirmation"
        message="Êtes-vous sûr de vouloir supprimer cette catégorie ?"
        onConfirm={async () => {
          setConfirm(false);
          // Attendre que le modal de confirmation soit fermé avant de lancer la suppression
          setTimeout(async () => {
            const res = await deleteCat(item.slug);
            if ("data" in res) {
              setSuccess(true);
            }
          }, 300); // Délai pour s'assurer que le modal est fermé
        }}
        confirmText="Confirmer"
        cancelText="Annuler"
      />
      <FdbView
        row
        ai="center"
        my={5}
        bg="#fff"
        px={5}
        py={15}
        style={{ borderRadius: 5 }}
      >
        <Image
          source={getCatImage(item)}
          resizeMode="cover"
          style={{ width: ITEM_WIDTH, height: ITEM_WIDTH }}
        />
        <FdbView ml={10} flex row ai="center" jc="space-between">
          <FdbView flex>
            <BoldText semibold={false} fz={16}>
              {item.nom}
            </BoldText>
            {!!promo && (
              <NormalText fz={10} mt={5}>
                Promotion : {`${promo.titre} | (-${promo.taux}%)`}
              </NormalText>
            )}
          </FdbView>

          <FdbView row ai="center">
            <MyIcon
              onPress={() => setConfirm(true)}
              color={colors.error}
              size={28}
              name="trash-2"
              type="feather"
            />
            <FdbView mx={10} />
            <MyIcon
              size={28}
              onPress={() => {
                router.push(
                  `/(tabs)/(categories)/update-sub-category?slug=${item.slug}`
                );
              }}
              color={colors.primary}
              name="edit"
              type="feather"
            />
          </FdbView>
        </FdbView>
      </FdbView>
    </>
  );
}
