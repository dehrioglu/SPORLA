import { getFirebaseServices } from "@/services/firebase";
import { supabase } from "@/services/supabase";

export async function uploadMedia(file: File, folder = "posts") {
  if (supabase) {
    const extension = file.name.split(".").pop() ?? "bin";
    const path = `${folder}/${crypto.randomUUID()}.${extension}`;
    const { error } = await supabase.storage.from("post-media").upload(path, file, {
      cacheControl: "31536000",
      upsert: false
    });

    if (!error) {
      const { data } = supabase.storage.from("post-media").getPublicUrl(path);
      return data.publicUrl;
    }
  }

  const firebase = getFirebaseServices();

  if (!firebase) {
    return new Promise<string>((resolve, reject) => {
      const reader = new FileReader();

      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error("Medya okunamadi."));
      reader.readAsDataURL(file);
    });
  }

  const { getDownloadURL, ref, uploadBytesResumable } = await import("firebase/storage");
  const storageRef = ref(firebase.storage, `${folder}/${crypto.randomUUID()}-${file.name}`);
  const task = uploadBytesResumable(storageRef, file);

  await new Promise<void>((resolve, reject) => {
    task.on("state_changed", undefined, reject, () => resolve());
  });

  return getDownloadURL(task.snapshot.ref);
}

export async function openCameraCapture() {
  if (typeof navigator === "undefined" || !navigator.mediaDevices) {
    return null;
  }

  return navigator.mediaDevices.getUserMedia({
    video: {
      facingMode: "environment"
    },
    audio: true
  });
}
