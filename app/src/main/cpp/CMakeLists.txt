cmake_minimum_required(VERSION 3.22.1)
project(emerald)

add_library(emerald SHARED emerald_jni_bridge.cpp)

find_library(log-lib log)
target_link_libraries(emerald ${log-lib})
