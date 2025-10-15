import { View, Text, StyleSheet, TextInput } from "react-native";
import { AntDesign } from '@expo/vector-icons';



export default function SearchBar({  }) {
  return (
    <View style={styles.container}>
        <TextInput
          placeholder="Rechercher ici"
          placeholderTextColor={"#CACACA"}
          />
          <AntDesign name="search1" size={20} color="#CACACA" style={{ justifyContent: "flex-end" }} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: 50,
    width: 285,
    backgroundColor: "white",
    borderColor: "gray",
    borderWidth: 1,
    borderRadius: 7,
    marginLeft: 15,
    marginRight: 5
  }
});
