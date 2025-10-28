import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "../../store";
import { getSocket } from "../../services/socket";
import {
    outletAddedFromSocket,
    socketOutletUpdated,
    socketOutletDeleted,
} from "../outlets/outletSlice";

export const SocketBridge: React.FC = () => {
    const dispatch = useDispatch<AppDispatch>();

    // only bind listeners if authenticated
    const { accessToken, status } = useSelector(
        (state: RootState) => state.auth
    );

    // for debugging purposes.. loging all events
    useEffect(() => {
        const socket = getSocket();

        const onAnyHandler = (event: string, data: any) => {
            console.log("[socket] any-event:", event, data);
        };

        socket.onAny(onAnyHandler);

        return () => {
            socket.offAny(onAnyHandler);
        };
    }, []);

    useEffect(() => {
        if (status !== "authenticated" || !accessToken) {
            return;
        }

        const socket = getSocket();

        //outlet created handler
        const handleCreated = (outletPayload: any) => {
            console.log(
                "[socket] outlet:created event received",
                outletPayload
            );

            if (outletPayload && outletPayload._id && outletPayload.brand) {
                console.log(
                    "[socket] dispatching outletAddedFromSocket for brand",
                    outletPayload.brand
                );
                dispatch(outletAddedFromSocket(outletPayload));
            } else {
                console.warn(
                    "[socket] malformed outlet payload",
                    outletPayload
                );
            }
        };

        //outlet updated handler
        const handleUpdated = (updatedPayload: any) => {
            console.log(
                "[socket] outlet:updated event received",
                updatedPayload
            );

            if (updatedPayload && updatedPayload._id && updatedPayload.brand) {
                dispatch(socketOutletUpdated(updatedPayload));
            } else {
                console.warn(
                    "[socket] malformed outlet update payload",
                    updatedPayload
                );
            }
        };

        // outlet deleted handler 
        const handleDeleted = (deletedPayload: any) => {
            console.log(
                "[socket] outlet:deleted event received",
                deletedPayload
            );

            if (deletedPayload && deletedPayload._id) {
                dispatch(socketOutletDeleted({ _id: deletedPayload._id }));
            } else {
                console.warn(
                    "[socket] malformed outlet delete payload",
                    deletedPayload
                );
            }
        };

        // bind events
        socket.on("outlet:created", handleCreated);
        socket.on("outlet:updated", handleUpdated);
        socket.on("outlet:deleted", handleDeleted);

        // cleanup on unmount / auth change
        return () => {
            socket.off("outlet:created", handleCreated);
            socket.off("outlet:updated", handleUpdated);
            socket.off("outlet:deleted", handleDeleted);
        };
    }, [dispatch, accessToken, status]);

    return null;
};
