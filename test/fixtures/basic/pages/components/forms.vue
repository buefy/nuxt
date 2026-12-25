<script setup lang="ts">
const text = ref('Ada')
const letter = ref('a')
const letters = ref(['a', 'b'])
const amount = ref(3)
const checked = ref(true)
</script>

<template>
    <main>
        <b-field label="Name" message="Required" type="is-danger">
            <b-input v-model="text" maxlength="10" />
        </b-field>
        <b-field label="Password"><b-input type="password" password-reveal /></b-field>
        <b-field label="Grouped" grouped>
            <b-input v-model="text" expanded />
            <b-button icon-left="check">Save</b-button>
        </b-field>
        <b-field label="Letter">
            <b-select v-model="letter" placeholder="Pick">
                <option value="a">A</option>
                <option value="b">B</option>
            </b-select>
        </b-field>
        <b-autocomplete v-model="text" :data="['Ada', 'Alan']" open-on-focus />
        <b-taginput v-model="letters" autocomplete :data="['c']" />
        <b-numberinput v-model="amount" />
        <b-checkbox v-model="checked">Agree</b-checkbox>
        <b-checkbox-button v-model="letters" native-value="a">A</b-checkbox-button>
        <b-radio v-model="letter" native-value="a">A</b-radio>
        <b-radio-button v-model="letter" native-value="b">B</b-radio-button>
        <b-switch v-model="checked">On</b-switch>
        <b-slider v-model="amount" :max="10" ticks>
            <b-slider-tick :value="5">Half</b-slider-tick>
        </b-slider>
        <b-rate v-model="amount" show-score />
        <b-upload multiple drag-drop>Drop</b-upload>
    </main>
</template>
