<script setup>
import {
    NavigationMenu,
    NavigationMenuItem,
    NavigationMenuLink,
    NavigationMenuList,
    navigationMenuTriggerStyle,
} from "@/components/ui/navigation-menu/index.js";
import {useRouter} from "vue-router";
import {cn} from "@/lib/utils";

const items = [
    {
        title: 'Игра',
        route: '/',
    },
    {
        title: 'Настройки',
        route: '/settings',
    },
    {
        title: 'Демо',
        route: '/demo',
    },
];

const router = useRouter();

function navigateTo(route) {
    router.push(route);
}
</script>

<template>
    <NavigationMenu :viewport="false">
        <NavigationMenuList>
            <NavigationMenuItem v-for="item in items">
                <NavigationMenuLink
                    as-child
                    :class="cn(
                        navigationMenuTriggerStyle(),
                        'xmas-nav-link text-zinc-300 hover:text-white',
                        router.currentRoute.value.path === item.route ? 'xmas-nav-link--active text-white' : '',
                    )"
                    :active="router.currentRoute.value.path === item.route"
                >
                    <a
                        @click.prevent="navigateTo(item.route)"
                        :href="item.route"
                    >{{ item.title }}</a>
                </NavigationMenuLink>
            </NavigationMenuItem>
        </NavigationMenuList>
    </NavigationMenu>
</template>
