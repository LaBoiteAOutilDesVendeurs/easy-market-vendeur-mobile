import { Redirect } from "expo-router";
import * as React from "react";
import { useAppSelector } from "../redux/root";
import Splash from "../shared/Splash";
import { getRedirectRoute } from "../utils/api/user.api";

const Index = () => {
  console.log("spkash");
  const user = useAppSelector((s) => s.user.user);
  const [mounted, setMounted] = React.useState(false);
  const [loading, setLoading] = React.useState(true);
  React.useEffect(() => {
    setMounted((old) => {
      if (!old) {
        setTimeout(() => {
          setLoading(false);
        }, 400);
      }
      return true;
    });
  }, []);

  if (loading) return <Splash />;

  return <Redirect href={getRedirectRoute(user)} />;
};

export default Index;
