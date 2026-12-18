import { useEffect } from "react";
import { useDispatch } from "react-redux";
import { setUserData } from "../src/redux/userSlice";
import { apiClient } from "../src/config/api.js";

function Fetchdata() {
  const dispatch = useDispatch();

  useEffect(() => {
    const getcurrentData = async () => {
      try {
        const result = await apiClient.get("/user/currentData");
        dispatch(setUserData(result.data.sabdata));
      } catch (error) {
        if (error?.response?.status === 401) {
          dispatch(setUserData(null));
          return;
        }
        console.error("Error fetching current user:", error);
      }
    };
    getcurrentData();
  }, [dispatch]);

  return null;
}

export default Fetchdata;
