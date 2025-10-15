import { Button, Image } from "@rneui/themed";
import { useRouter } from "expo-router";
import * as React from "react";
import { ScrollView } from "react-native";
import { InputItemProps, renderInputs, useFormData } from "../components/Form";
import StackScreen from "../components/StackScreen";
import { FdbView } from "../components/Utils";
import { DIMENSIONS } from "../constants/constants";
import { useUser } from "../redux/root";
import { CustomModal } from "../shared/CustomModal";
import { useThemeColors } from "../theme/theme";
import { ContactUsApi } from "../utils/api/contact/contactUs.api";
import { useToast } from "../utils/time";

type Form = {
  message: string;
  user: number;
  slug: string;
};

const Page = () => {
  const user = useUser();
  const router = useRouter();
  const colors = useThemeColors();
  const [success, setSuccess] = React.useState(false);
  const [exec, { isLoading }] = ContactUsApi.useSendContactMessageMutation();
  const { onChange, data, errors, onSubmitForm } = useFormData<Form>(
    { message: "", user: user?.id, slug: user?.slug },
    (Yup) => {
      return {
        message: Yup.string().required().min(10).label("Message"),
      };
    }
  );
  const toast = useToast();
  const inputs: InputItemProps<Form>[] = [
    {
      name: "message",
      input: true,
      multiline: true,
      placeholder: "En quoi pouvons-nous vous aider?",
    },
  ];

  const onSubmit = React.useCallback(
    async (data: Form) => {
      //@ts-ignore
      const { data: res, error } = await exec(data);
      if (!error) {
        setSuccess(true);
      } else {
        toast(
          "Une erreur s'est produite lors de l'envoie de votre message",
          true
        );
      }
    },
    [data]
  );

  const WIDTH = DIMENSIONS.width * 0.2;
  return (
    <FdbView flex bg={colors.background}>
      <CustomModal
        onHide={() => {
          setSuccess(false);
          router.back();
        }}
        visible={success}
        type="Félicitation🎉"
        title="Félicitation🎉"
        message="Votre message a été envoyé avec succès"
      />
      <StackScreen title="Aide" />
      <ScrollView contentContainerStyle={{ padding: 15 }}>
        <FdbView my={30} ai="center" jc="center">
          <Image
            source={require("../assets/icons/contact-us.png")}
            style={{ width: WIDTH, height: WIDTH }}
          />
        </FdbView>
        {renderInputs(
          inputs.map((i) => ({
            onChange: (v: any) => onChange(i.name, v),
            value: data[i.name] as string,
            error: errors[i.name] as string,
            ...i,
          }))
        )}

        <FdbView style={{ marginVertical: 15 }}>
          <Button
            loading={isLoading}
            onPress={() => onSubmitForm(onSubmit)}
            title="Envoyer"
          />
        </FdbView>
      </ScrollView>
    </FdbView>
  );
};

export default Page;
