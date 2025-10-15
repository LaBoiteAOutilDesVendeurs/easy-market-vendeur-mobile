import { Button, Image, useTheme } from "@rneui/themed";
import { router, useGlobalSearchParams } from "expo-router";
import React, { ReactNode, useEffect, useState } from "react";
import { Platform, ScrollView } from "react-native";
import { TouchableOpacity } from "react-native-gesture-handler";
import { useFormData } from "../../components/Form";
import StackScreen from "../../components/StackScreen";
import { FdbView } from "../../components/Utils";
import { DIMENSIONS } from "../../constants/constants";
import { useAppDispatch, useAppSelector } from "../../redux/root";
import { addSeller } from "../../redux/slices/sellers.slice";
import { onSetUserToken } from "../../redux/slices/user.slice";
import Avoiding from "../../shared/Avoiding";
import { InputForm, MyCheckbox } from "../../shared/Input";
import { BoldText, NormalText } from "../../shared/Texts";
import { LeftHeaderIcon } from "../../shared/header";
import { useThemeColors } from "../../theme/theme";
import { AuthApi } from "../../utils/api/auth/auth.api";
import { AuthFormData } from "../../utils/api/auth/auth.type";
import { setItem } from "../../utils/userStorage";

function Login() {
  const dispatch = useAppDispatch();
  const [exec, { isLoading }] = AuthApi.useLoginMutation();
  const { theme } = useTheme();
  const sellers = useAppSelector((s) => s.sellers);
  const { email } = useGlobalSearchParams<{ email: string }>();
  const [remember, setRemember] = useState(true);
  const { data, onChange, errors, setErrors, onSubmitForm } =
    useFormData<AuthFormData>(
      {
        email: "",
        password: "",
      },
      (Yup) => ({
        password: Yup.string().required().label("Mot de passe"),
        email: Yup.string().email().required().label("Adresse email"),
      })
    );

  const onSubmit = React.useCallback(async (data: AuthFormData) => {
    const res = await exec(data);
    console.log("data", res);

    if ("error" in res) {
      const { error } = res as any;
      const message = error?.data?.message;
      setErrors({
        email: message || "Adresse email ou mot de passe incorrect",
      });
    } else {
      const { data: user, token } = res.data;
      if (user.user_type === "VENDEUR") {
        dispatch(
          addSeller({
            email: data.email,
            password: data.password,
            user,
          })
        );
        dispatch(onSetUserToken({ token, user }));
        router.replace("/(tabs)/home");
        router.navigate("/(tabs)/home");
      } else {
        setErrors({
          email: "Adresse email ou mot de passe incorrect",
        });
      }
    }
  }, []);

  useEffect(() => {
    if (email) {
      const finded = sellers.find((s) => s.email === email);
      if (finded) {
        const data = {
          email: finded.email,
          password: finded.password,
        };
        onChange(data);
        onSubmit(data);
      }
    }
  }, [email, sellers.length]);

  useEffect(() => {
    setItem("remember", remember);
  }, [remember]);

  return (
    <AuthContainer
      title="Connexion"
      //  subTitle={<AppSellers />}
      subTitle=""
    >
      <InputForm
        error={errors.email}
        input
        inputStyle={{ fontFamily: "Montserrat", fontSize: 14 }}
        placeholder="Adresse email"
        autoCapitalize="none"
        testID="email"
        value={data.email}
        onChange={(value) => {
          onChange("email", value);
        }}
        inputContainerStyle={{
          maxWidth: Platform.OS === "web" ? "100%" : undefined,
          width: "100%",
        }}
      />
      <InputForm
        error={errors.password}
        input
        inputStyle={{ fontFamily: "Montserrat", fontSize: 14 }}
        placeholder="Mot de passe"
        enableShowPassword
        secureTextEntry
        testID="password"
        autoCapitalize="none"
        value={data.password}
        onChange={(value) => {
          onChange("password", value);
        }}
        inputContainerStyle={{
          maxWidth: Platform.OS === "web" ? "100%" : undefined,
          width: "100%",
        }}
      />
      <FdbView row ai="center" jc="space-between" my={20}>
        <MyCheckbox
          value={remember}
          onChange={setRemember}
          checked={remember}
          checkedColor={theme.colors.primary}
          label={
            <NormalText fz={12} ml={5}>
              Souviens-toi de moi
            </NormalText>
          }
        />
        <TouchableOpacity
          onPress={() => router.navigate("/(auth)/forget-password")}
        >
          <NormalText fz={12} ta="right" color="grey0">
            Mot de passe oublié ?
          </NormalText>
        </TouchableOpacity>
      </FdbView>

      <FdbView mb={50}>
        <Button
          onPress={() => onSubmitForm(onSubmit)}
          loading={isLoading}
          disabled={isLoading}
          testID="submit"
          color={"secondary"}
          titleStyle={{ color: "#FFF" }}
          title="Connexion"
          containerStyle={{
            maxWidth: Platform.OS === "web" ? "100%" : undefined,
            width: "100%",
          }}
        />
      </FdbView>
    </AuthContainer>
  );
}

export default Login;

const IMG_HEIGHT = DIMENSIONS.height * 0.1;

export function AuthContainer({
  children,
  title,
  subTitle,
  leftIcon,
}: {
  children: any;
  title: string;
  subTitle: string | ReactNode;
  leftIcon?: boolean;
}) {
  const colors = useThemeColors();
  return (
    <FdbView flex bg={colors.background}>
      <StackScreen />
      <Avoiding>
        <ScrollView
          keyboardShouldPersistTaps={"always"}
          contentContainerStyle={{
            padding: 15,
          }}
          bounces={false}
        >
          {!!leftIcon && (
            <FdbView
              style={{
                position: "absolute",
                top: 15,
                left: 15,
                elevation: 10,
                zIndex: 10,
              }}
            >
              <LeftHeaderIcon />
            </FdbView>
          )}

          <FdbView
            ai="center"
            jc="center"
            mt={IMG_HEIGHT * 0.5}
            mb={IMG_HEIGHT * 0.7}
          >
            <Image
              resizeMode="contain"
              style={{ width: DIMENSIONS.width * 0.6, height: IMG_HEIGHT }}
              source={require("../../assets/icon_primary.png")}
            />
          </FdbView>
          <FdbView
            ai="center"
            style={{
              maxWidth: Platform.OS === "web" ? 1000 : "100%",
              marginHorizontal: Platform.OS === "web" ? "auto" : 0,
              width: "100%",
            }}
          >
            <BoldText mb={10} fz={22} ta="center">
              {title}
            </BoldText>
            <NormalText color="grey0" mb={30} ta="center">
              {subTitle}
            </NormalText>
          </FdbView>
          <FdbView
            style={{
              maxWidth: Platform.OS === "web" ? 800 : "100%",
              marginHorizontal: Platform.OS === "web" ? "auto" : 0,
              width: "100%",
            }}
          >
            {children}
          </FdbView>
        </ScrollView>
      </Avoiding>
    </FdbView>
  );
}
