import React, { useEffect, useState } from 'react';

import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    FlatList,
    StyleSheet,
    SafeAreaView,
    StatusBar,
    Alert,
    Modal,
    ScrollView,
    ActivityIndicator,
    KeyboardAvoidingView,
    Platform
} from 'react-native';

const h = React.createElement;

const API_URL = 'https://192.168.20.217/api/courses';

export default function App() {

    const [courses, setCourses] = useState([]);
    const [keyword, setKeyword] = useState('');
    const [loading, setLoading] = useState(false);
    const [visible, setVisible] = useState(false);
    const [editId, setEditId] = useState(null);

    const [courseName, setCourseName] = useState('');
    const [teacher, setTeacher] = useState('');
    const [duration, setDuration] = useState('');
    const [price, setPrice] = useState('');

    // 1. LAY DANH SACH KHOA HOC

    const getCourses = async(searchText = '') => {
        try {
            setLoading(true);

            const response = await fetch(
                API_URL + '?search=' + encodeURIComponent(searchText)
            );

            if (!response.ok) {
                throw new Error('Khong the tai du lieu');
            }

            const data = await response.json();

            setCourses(Array.isArray(data) ? data : []);

        } catch (error) {

            Alert.alert(
                'Loi ket noi',
                'Kiem tra Backend va dia chi IP.'
            );

        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        getCourses('');
    }, []);

    // 2. XOA DU LIEU FORM

    const clearForm = () => {
        setCourseName('');
        setTeacher('');
        setDuration('');
        setPrice('');
        setEditId(null);
    };

    // 3. THEM KHOA HOC

    const addCourse = () => {
        clearForm();
        setVisible(true);
    };

    // 4. SUA KHOA HOC

    const editCourse = (item) => {
        setEditId(item.id);
        setCourseName(item.name || '');
        setTeacher(item.teacher || '');
        setDuration(String(item.duration || ''));
        setPrice(String(item.price != null ? item.price : ''));
        setVisible(true);
    };

    // 5. LUU KHOA HOC

    const submitCourse = async() => {

        if (
            courseName.trim() === '' ||
            teacher.trim() === '' ||
            duration.trim() === '' ||
            price.trim() === ''
        ) {
            Alert.alert(
                'Thong bao',
                'Vui long nhap day du thong tin.'
            );
            return;
        }

        const money = Number(price);

        if (!Number.isFinite(money) || money < 0) {
            Alert.alert('Loi', 'Hoc phi phai la so hop le.');
            return;
        }

        const course = {
            name: courseName.trim(),
            teacher: teacher.trim(),
            duration: duration.trim(),
            price: money
        };

        try {
            setLoading(true);

            const url = editId === null ?
                API_URL :
                API_URL + '/' + editId;

            const response = await fetch(url, {
                method: editId === null ? 'POST' : 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(course)
            });

            if (!response.ok) {
                throw new Error('Khong the luu khoa hoc.');
            }

            setVisible(false);
            clearForm();

            Alert.alert('Thanh cong', 'Da luu khoa hoc.');

            await getCourses(keyword);

        } catch (error) {

            Alert.alert('Loi', error.message);

        } finally {
            setLoading(false);
        }
    };

    // 6. XOA KHOA HOC

    const removeCourse = (id) => {

        Alert.alert(
            'Xac nhan',
            'Ban co muon xoa khoa hoc nay khong?', [{
                    text: 'Khong',
                    style: 'cancel'
                },
                {
                    text: 'Xoa',
                    style: 'destructive',

                    onPress: async() => {

                        try {
                            setLoading(true);

                            const response = await fetch(
                                API_URL + '/' + id, {
                                    method: 'DELETE'
                                }
                            );

                            if (!response.ok) {
                                throw new Error('Khong the xoa.');
                            }

                            Alert.alert(
                                'Thanh cong',
                                'Da xoa khoa hoc.'
                            );

                            await getCourses(keyword);

                        } catch (error) {

                            Alert.alert('Loi', error.message);

                        } finally {
                            setLoading(false);
                        }
                    }
                }
            ]
        );
    };

    // 7. HIEN THI TUNG KHOA HOC

    const showCourse = ({ item, index }) => {

        return h(
            View, { style: styles.card },

            h(
                Text, { style: styles.number },
                'KHÓA HỌC ' + (index + 1)
            ),

            h(
                Text, { style: styles.courseName },
                item.name
            ),

            h(
                Text, { style: styles.info },
                'Giảng viên: ' + item.teacher
            ),

            h(
                Text, { style: styles.info },
                'Thời lượng: ' + item.duration
            ),

            h(
                Text, { style: styles.price },
                'Học phí: ' +
                Number(item.price).toLocaleString('vi-VN') +
                ' VNĐ'
            ),

            h(
                View, { style: styles.buttons },

                h(
                    TouchableOpacity, {
                        style: styles.editButton,
                        onPress: () => editCourse(item)
                    },

                    h(
                        Text, { style: styles.buttonText },
                        'SỬA'
                    )
                ),

                h(
                    TouchableOpacity, {
                        style: styles.deleteButton,
                        onPress: () => removeCourse(item.id)
                    },

                    h(
                        Text, { style: styles.buttonText },
                        'XÓA'
                    )
                )
            )
        );
    };

    // 8. GIAO DIEN CHINH

    return h(
        SafeAreaView, { style: styles.screen },

        h(StatusBar, {
            backgroundColor: '#173F73',
            barStyle: 'light-content'
        }),

        h(
            View, { style: styles.header },

            h(
                Text, { style: styles.title },
                'QUẢN LÝ KHÓA HỌC'
            ),

            h(
                Text, { style: styles.subtitle },
                'Ứng dụng React Native - REST API'
            )
        ),

        h(
            View, { style: styles.content },

            h(
                View, { style: styles.searchArea },

                h(TextInput, {
                    style: styles.searchInput,
                    placeholder: 'Nhập tên khóa học...',
                    value: keyword,
                    onChangeText: setKeyword,
                    onSubmitEditing: () => getCourses(keyword)
                }),

                h(
                    TouchableOpacity, {
                        style: styles.searchButton,
                        onPress: () => getCourses(keyword)
                    },

                    h(
                        Text, { style: styles.buttonText },
                        'TÌM'
                    )
                )
            ),

            h(
                TouchableOpacity, {
                    style: styles.addButton,
                    onPress: addCourse
                },

                h(
                    Text, { style: styles.buttonText },
                    '+ THÊM KHÓA HỌC'
                )
            ),

            h(
                Text, { style: styles.heading },
                'DANH SÁCH KHÓA HỌC'
            ),

            loading ?
            h(ActivityIndicator, {
                size: 'large',
                color: '#173F73',
                style: styles.loader
            }) :
            null,

            h(FlatList, {
                data: courses,
                keyExtractor: (item) => String(item.id),
                renderItem: showCourse,
                refreshing: loading,
                onRefresh: () => getCourses(keyword),
                keyboardShouldPersistTaps: 'handled',

                ListEmptyComponent: !loading ?
                    h(
                        Text, { style: styles.empty },
                        'Chưa có dữ liệu khóa học.'
                    ) : null
            })
        ),

        // 9. FORM THEM VA SUA

        h(
            Modal, {
                visible: visible,
                transparent: true,
                animationType: 'slide',
                onRequestClose: () => setVisible(false)
            },

            h(
                KeyboardAvoidingView, {
                    style: styles.modalBackground,
                    behavior: Platform.OS === 'ios' ?
                        'padding' : undefined
                },

                h(
                    View, { style: styles.modal },

                    h(
                        ScrollView, {
                            keyboardShouldPersistTaps: 'handled',
                            showsVerticalScrollIndicator: false
                        },

                        h(
                            Text, { style: styles.modalTitle },
                            editId === null ?
                            'THÊM KHÓA HỌC' :
                            'SỬA KHÓA HỌC'
                        ),

                        h(
                            Text, { style: styles.label },
                            'Tên khóa học'
                        ),

                        h(TextInput, {
                            style: styles.input,
                            value: courseName,
                            onChangeText: setCourseName,
                            placeholder: 'Nhập tên khóa học'
                        }),

                        h(
                            Text, { style: styles.label },
                            'Giảng viên'
                        ),

                        h(TextInput, {
                            style: styles.input,
                            value: teacher,
                            onChangeText: setTeacher,
                            placeholder: 'Nhập tên giảng viên'
                        }),

                        h(
                            Text, { style: styles.label },
                            'Thời lượng'
                        ),

                        h(TextInput, {
                            style: styles.input,
                            value: duration,
                            onChangeText: setDuration,
                            placeholder: 'Ví dụ: 8 tuần'
                        }),

                        h(
                            Text, { style: styles.label },
                            'Học phí'
                        ),

                        h(TextInput, {
                            style: styles.input,
                            value: price,
                            onChangeText: setPrice,
                            placeholder: 'Nhập học phí',
                            keyboardType: 'numeric'
                        }),

                        h(
                            TouchableOpacity, {
                                style: styles.saveButton,
                                onPress: submitCourse,
                                disabled: loading
                            },

                            h(
                                Text, { style: styles.buttonText },
                                'LƯU THÔNG TIN'
                            )
                        ),

                        h(
                            TouchableOpacity, {
                                style: styles.closeButton,
                                onPress: () => setVisible(false)
                            },

                            h(
                                Text, { style: styles.closeText },
                                'ĐÓNG'
                            )
                        )
                    )
                )
            )
        )
    );
}

// 10. CSS GIAO DIEN

const styles = StyleSheet.create({

    screen: {
        flex: 1,
        backgroundColor: '#F1F5F9'
    },

    header: {
        backgroundColor: '#173F73',
        padding: 22,
        alignItems: 'center'
    },

    title: {
        color: '#FFFFFF',
        fontSize: 22,
        fontWeight: 'bold'
    },

    subtitle: {
        color: '#DCEBFF',
        marginTop: 6,
        fontSize: 13
    },

    content: {
        flex: 1,
        padding: 15
    },

    searchArea: {
        flexDirection: 'row',
        marginBottom: 12
    },

    searchInput: {
        flex: 1,
        height: 45,
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor: '#CBD5E1',
        borderRadius: 8,
        paddingHorizontal: 12
    },

    searchButton: {
        backgroundColor: '#2563EB',
        justifyContent: 'center',
        paddingHorizontal: 17,
        borderRadius: 8,
        marginLeft: 8
    },

    addButton: {
        backgroundColor: '#16A34A',
        padding: 13,
        borderRadius: 8,
        alignItems: 'center',
        marginBottom: 17
    },

    heading: {
        fontSize: 17,
        fontWeight: 'bold',
        color: '#173F73',
        marginBottom: 12
    },

    card: {
        backgroundColor: '#FFFFFF',
        borderRadius: 10,
        padding: 15,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: '#E2E8F0'
    },

    number: {
        color: '#64748B',
        fontSize: 12,
        fontWeight: 'bold',
        marginBottom: 6
    },

    courseName: {
        color: '#173F73',
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 8
    },

    info: {
        color: '#475569',
        fontSize: 14,
        marginBottom: 5
    },

    price: {
        color: '#DC2626',
        fontWeight: 'bold',
        marginTop: 5
    },

    buttons: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
        marginTop: 14
    },

    editButton: {
        backgroundColor: '#2563EB',
        paddingVertical: 9,
        paddingHorizontal: 22,
        borderRadius: 7,
        marginRight: 10
    },

    deleteButton: {
        backgroundColor: '#DC2626',
        paddingVertical: 9,
        paddingHorizontal: 22,
        borderRadius: 7
    },

    buttonText: {
        color: '#FFFFFF',
        fontWeight: 'bold'
    },

    loader: {
        margin: 10
    },

    empty: {
        textAlign: 'center',
        color: '#64748B',
        marginTop: 30
    },

    modalBackground: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'center',
        padding: 20
    },

    modal: {
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
        padding: 20,
        maxHeight: '90%'
    },

    modalTitle: {
        textAlign: 'center',
        color: '#173F73',
        fontSize: 20,
        fontWeight: 'bold',
        marginBottom: 15
    },

    label: {
        color: '#334155',
        fontWeight: 'bold',
        marginTop: 10,
        marginBottom: 6
    },

    input: {
        height: 45,
        borderWidth: 1,
        borderColor: '#CBD5E1',
        borderRadius: 8,
        paddingHorizontal: 12,
        backgroundColor: '#F8FAFC'
    },

    saveButton: {
        backgroundColor: '#16A34A',
        padding: 14,
        alignItems: 'center',
        borderRadius: 8,
        marginTop: 20
    },

    closeButton: {
        backgroundColor: '#E2E8F0',
        padding: 14,
        alignItems: 'center',
        borderRadius: 8,
        marginTop: 10,
        marginBottom: 10
    },

    closeText: {
        color: '#334155',
        fontWeight: 'bold'
    }
});