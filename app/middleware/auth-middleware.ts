export default defineNuxtRouteMiddleware(async () => {
  const { data, execute } = useFetch("http://localhost:8081/v1/auth/user", {
    onResponseError({ request, response, options }) {
      const errors: string = (response._data.errors as string).toLowerCase();
      console.log(response);
      if (errors == "unauthorized") {
        navigateTo("/login");
      }
    },
    immediate: false,
  });

  await execute();

  console.log(data);
});
