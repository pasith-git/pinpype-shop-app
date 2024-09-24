import { faker } from "@faker-js/faker";
import { ref } from "vue";

interface ToDo {
  id: number;
  title: string;
  context: string;
}

export function useFetchToDoList() {
  function createRandomToDoList(): ToDo {
    return {
      id: faker.number.int(),
      title: faker.lorem.words(3),
      context: faker.lorem.paragraphs(1)
    };
  }

  const toDoList = ref<ToDo[]>(
    faker.helpers.multiple(createRandomToDoList, {
      count: 5
    })
  );
  return toDoList;
}
