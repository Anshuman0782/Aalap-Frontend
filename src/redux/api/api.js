import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { server } from "../../constants/config";
import { getToken } from "../../lib/authToken";

const api =createApi({
    reducerPath: "api",
    baseQuery: fetchBaseQuery({
        baseUrl: `${server}/api/v1/`,
        credentials: "include",
        prepareHeaders: (headers) => {
            const token = getToken();
            if (token) headers.set("Authorization", `Bearer ${token}`);
            return headers;
        },
    }),
    tagTypes: ["Chat", "User", "Message", "ChatInfo", "Notifications"],

    endpoints: (builder) => ({
        myChats: builder.query({
            query: () => ({
               
                    url: "chat/my",
                    credentials: "include",

            }),
            providesTags: ["Chat"],
        }),

        searchUser: builder.query({
            query: (name) => ({
                url: `user/search?name=${name}`,
                credentials: "include",
            }),
            providesTags: ["User"],
        }),
        sendFriendRequest: builder.mutation({
            query: (data) => ({
                url: "user/sendrequest",
                method: "PUT",
                credentials: "include",
                body: data,

            }),
            invalidatesTags: ["User"],
        }),
        getNotifications: builder.query({
            query: () => ({
                url: `user/notifications`,
                credentials: "include",
            }),
            providesTags: ["Notifications"],
            keepUnusedDataFor: 0,
        }),
        
        acceptFriendRequest: builder.mutation({
            query: (data) => ({
                url: "user/acceptrequest",
                method: "PUT",
                credentials: "include",
                body: data,

            }),
            invalidatesTags: ["Chat", "ChatInfo", "Notifications"],
        }),

        chatDetails: builder.query({
            query: ({ chatId, populate = false }) => {


                let url = `chat/${chatId}`;
                if(populate) url += "?populate=true";


                return {
                    url,
                    credentials: "include",
                };
            },
            providesTags: ["chat"],
        }),

        getMessages: builder.query({
            query: ({ chatId, page }) => ({

                url: `chat/message/${chatId}?page=${page}`,
                credentials: "include",

            }),

            keepUnusedDataFor: 0,
        }),
        sendAttachments: builder.mutation({
            query: (data) => ({
                url: "chat/message",
                method: "POST",
                credentials: "include",
                body: data,

            }),
          
        }),
        myGroups: builder.query({
            query: () => ({
               
                    url: "chat/my/groups",
                    credentials: "include",
            }),
            providesTags: ["Chat"],
        }),
        availableFriends: builder.query({
            query: (chatId) => {
                let url = `user/friends`;
                if(chatId) url += `?chatId=${chatId}`;

                return {
                    url,
                    credentials: "include",
                };
            },
            providesTags: ["chat"],
        }),
        newGroup: builder.mutation({
            query: ({name, members}) => ({
                url: "chat/new",
                method: "POST",
                credentials: "include",
                body: { name, members },
            }),
            invalidatesTags: ["Chat", "ChatInfo"],
        }),

        renameGroup: builder.mutation({
            query: ({chatId, name}) => ({
                url: `chat/${chatId}`,
                method: "PUT",
                credentials: "include",
                body: { name },

            }),
            invalidatesTags: ["Chat", "ChatInfo"],
        }),

         removeGroupMember: builder.mutation({
            query: ({ chatId, userId }) => ({
                url: `chat/removemember`,
                method: "PUT",
                credentials: "include",
                body: { chatId, userId },

            }),
            invalidatesTags: ["Chat", "ChatInfo"],
        }),

          addGroupMembers: builder.mutation({
            query: ({ members, chatId }) => ({
                url: `chat/addmembers`,
                method: "PUT",
                credentials: "include",
                body: { members, chatId },

            }),
            invalidatesTags: ["Chat", "ChatInfo"],
        }),

         deleteChat: builder.mutation({
            query: (chatId) => ({
                url: `chat/${chatId}`,
                method: "DELETE",
                credentials: "include",
            }),
            invalidatesTags: ["Chat", "ChatInfo"],
        }),


    linkPreview: builder.query({
      query: (url) => ({ url: `chat/link-preview?url=${encodeURIComponent(url)}`, credentials: "include" }),
      transformResponse: (res) => res?.preview || null,
      keepUnusedDataFor: 3600,
    }),

    chatInfo: builder.query({
      query: (chatId) => ({ url: `chat/${chatId}/info`, credentials: "include" }),
      providesTags: ["ChatInfo"],
      keepUnusedDataFor: 30,
    }),

    updateGroup: builder.mutation({
      query: ({ chatId, ...body }) => ({ url: `chat/${chatId}`, method: "PUT", credentials: "include", body }),
      invalidatesTags: ["Chat", "ChatInfo"],
    }),

    setGroupAvatar: builder.mutation({
      query: ({ chatId, file }) => {
        const form = new FormData();
        form.append("avatar", file);
        return { url: `chat/${chatId}/avatar`, method: "PUT", credentials: "include", body: form };
      },
      invalidatesTags: ["Chat", "ChatInfo"],
    }),

    removeGroupAvatar: builder.mutation({
      query: (chatId) => ({ url: `chat/${chatId}/avatar`, method: "DELETE", credentials: "include" }),
      invalidatesTags: ["Chat", "ChatInfo"],
    }),

    setGroupAdmin: builder.mutation({
      query: ({ chatId, userId, admin }) => ({
        url: `chat/${chatId}/admin`,
        method: "PUT",
        credentials: "include",
        body: { userId, admin },
      }),
      invalidatesTags: ["ChatInfo"],
    }),

    deleteMessages: builder.mutation({
      query: ({ chatId, messageIds, type }) => ({
        url: `chat/message/delete`,
        method: "PUT",
        credentials: "include",
        body: { chatId, messageIds, type },
      }),
    }),

    leaveGroup: builder.mutation({
      query: (chatId) => ({
        url: `chat/leave/${chatId}`,
        method: "DELETE",
        credentials: "include",
      }),
      invalidatesTags: ["Chat", "ChatInfo"],
    }),


    }),

});
export default api;

export const {
     useMyChatsQuery,
     useLazySearchUserQuery,
    useSendFriendRequestMutation,
    useGetNotificationsQuery,
    useAcceptFriendRequestMutation,
    useChatDetailsQuery,
    useGetMessagesQuery,
    useSendAttachmentsMutation,
    useMyGroupsQuery,
    useAvailableFriendsQuery,
    useNewGroupMutation,
    useRenameGroupMutation,
    useRemoveGroupMemberMutation,
    useAddGroupMembersMutation,
    useDeleteChatMutation,
    useLeaveGroupMutation,
    useDeleteMessagesMutation,
    useChatInfoQuery,
    useLinkPreviewQuery,
    useUpdateGroupMutation,
    useSetGroupAvatarMutation,
    useRemoveGroupAvatarMutation,
    useSetGroupAdminMutation,
    
 } = api;