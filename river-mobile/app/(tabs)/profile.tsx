import {
    ActivityIndicator,
    Alert,
    Button,
    StyleSheet,
    Text,
    TextInput,
    View
} from "react-native";

import { useEffect, useState } from "react";

import {
    getMyProfile,
    updateMyProfile,
    UserProfile
} from "../../src/api/userApi";

export default function ProfileScreen() {

  const [profile,setProfile] = useState<UserProfile | null>(null);
  const [fullName,setFullName] = useState("");
  const [editing,setEditing] = useState(false);
  const [loading,setLoading] = useState(true);
  const [saving,setSaving] = useState(false);

  useEffect(()=>{

    loadProfile();

  },[]);

  const loadProfile = async ()=>{

    try{

      const user = await getMyProfile();

      setProfile(user);
      setFullName(user.fullName || "");

    }catch(err){

      console.log(err);
      Alert.alert("Error","Failed to load profile");

    }

    setLoading(false);

  };

  const handleSave = async ()=>{

    if(!profile) return;

    const nextName = fullName.trim();

    if(nextName === profile.fullName){

      Alert.alert("Info","No changes to save");
      return;

    }

    setSaving(true);

    try{

      const updated = await updateMyProfile({
        fullName:nextName
      });

      setProfile(updated);
      setFullName(updated.fullName);

      Alert.alert("Success","Profile updated");

      setEditing(false);

    }catch(err){

      console.log(err);
      Alert.alert("Error","Update failed");

    }

    setSaving(false);

  };

  const handleCancel = ()=>{

    if(profile){
      setFullName(profile.fullName);
    }

    setEditing(false);

  };

  if(loading){

    return(

      <View style={styles.center}>
        <ActivityIndicator size="large"/>
      </View>

    );

  }

  return(

    <View style={styles.container}>

      {/* AVATAR */}

      <View style={styles.avatarBox}>

        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {profile?.email?.charAt(0).toUpperCase()}
          </Text>
        </View>

        <Text style={styles.email}>
          {profile?.email}
        </Text>

        <Text style={styles.member}>
          Member since {profile?.createdAt
            ? new Date(profile.createdAt).toLocaleDateString()
            : "-"}
        </Text>

      </View>

      {/* INFO */}

      <View style={styles.form}>

        <Text style={styles.label}>Email</Text>

        <TextInput
          style={styles.input}
          value={profile?.email}
          editable={false}
        />

        <Text style={styles.label}>Full Name</Text>

        <TextInput
          style={styles.input}
          value={fullName}
          editable={editing}
          onChangeText={setFullName}
        />

        <Text style={styles.label}>Role</Text>

        <TextInput
          style={styles.input}
          value={profile?.role}
          editable={false}
        />

      </View>

      {/* BUTTONS */}

      {editing ? (

        <View style={styles.buttonRow}>

          <Button
            title={saving ? "Saving..." : "Save"}
            onPress={handleSave}
          />

          <Button
            title="Cancel"
            color="gray"
            onPress={handleCancel}
          />

        </View>

      ) : (

        <Button
          title="Edit Profile"
          onPress={()=>setEditing(true)}
        />

      )}

    </View>

  );

}

const styles = StyleSheet.create({
  container:{
    flex:1,
    padding:20,
    backgroundColor:"#fff"
  },

  center:{
    flex:1,
    justifyContent:"center",
    alignItems:"center",
    backgroundColor:"#fff"
  },

  avatarBox:{
    alignItems:"center",
    marginBottom:30
  },

  avatar:{
    width:100,
    height:100,
    borderRadius:50,
    backgroundColor:"#007bff",
    justifyContent:"center",
    alignItems:"center"
  },

  avatarText:{
    fontSize:36,
    color:"#fff"
  },

  email:{
    marginTop:10,
    fontSize:16,
    fontWeight:"bold",
    color:"#000"
  },

  member:{
    color:"#666"
  },

  form:{
    marginBottom:20
  },

  label:{
    marginTop:10,
    marginBottom:5,
    color:"#000"
  },

  input:{
    borderWidth:1,
    borderColor:"#ddd",
    borderRadius:8,
    padding:10,
    color:"#000",
    backgroundColor:"#fff"
  },

  buttonRow:{
    flexDirection:"row",
    justifyContent:"space-between",
    gap:10
  },

  btn:{
    flex:1,
    backgroundColor:"#007bff",
    padding:12,
    borderRadius:10,
    alignItems:"center"
  },

  btnText:{
    color:"#fff",
    fontWeight:"bold"
  }
});